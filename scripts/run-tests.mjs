import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const outDir = path.join(root, '.test-dist');
const require = createRequire(import.meta.url);

fs.rmSync(outDir, { recursive: true, force: true });

try {
  const tscBin = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(
    process.execPath,
    [
      tscBin,
      '--outDir', outDir,
      '--rootDir', path.join(root, 'src'),
      '--module', 'commonjs',
      '--target', 'ES2020',
      '--moduleResolution', 'node',
      '--esModuleInterop',
      '--skipLibCheck',
      '--strict',
      path.join(root, 'src', 'lib', 'financial', 'financial-plan.ts'),
      path.join(root, 'src', 'lib', 'agent', 'finance.ts'),
      path.join(root, 'src', 'lib', 'agent', 'tools.ts'),
      path.join(root, 'src', 'lib', 'engine', 'entrepreneurReadiness.ts'),
    ],
    { stdio: 'inherit' }
  );

  const { FinancialCalculator } = require(path.join(outDir, 'lib', 'financial', 'financial-plan.js'));
  const {
    calculateEmi,
    recomputeEconomicsForTenure,
    runSensitivitySimulation,
  } = require(path.join(outDir, 'lib', 'agent', 'finance.js'));
  const {
    computeFinancialEngine,
    matchSchemes,
    computeViabilityScore,
    runGuardrailAudit,
  } = require(path.join(outDir, 'lib', 'agent', 'tools.js'));
  const { EntrepreneurReadinessEngine } = require(
    path.join(outDir, 'lib', 'engine', 'entrepreneurReadiness.js')
  );
  const { ARCHETYPE_GLOBAL_WEIGHTS } = require(
    path.join(outDir, 'lib', 'engine', 'archetypeWeights.js')
  );

  let passed = 0;
  const test = (name, fn) => {
    fn();
    console.log(`PASS: ${name}`);
    passed++;
  };

  // 1. Canonical 10/90 concessional loan boundary tests
  test('Concessional 10/90 built-in boundary tests pass', () => {
    const res = FinancialCalculator.runBoundaryTests();
    assert.equal(res.passed, true, res.results.join('\n'));
  });

  test('Concessional 10/90 guards zero and negative margin', () => {
    assert.equal(FinancialCalculator.calculateConcessionalPlan(0).outOfRange, true);
    assert.equal(FinancialCalculator.calculateConcessionalPlan(-5000).outOfRange, true);
    assert.equal(FinancialCalculator.calculateConcessionalPlan(NaN).outOfRange, true);
  });

  test('Concessional 10/90 micro moratorium schedule ends at near-zero balance', () => {
    const plan = FinancialCalculator.calculateConcessionalPlan(10000);
    assert.equal(plan.schemeId, 'micro_finance');
    assert.equal(plan.amortizationSchedule.length, 12);
    assert.equal(plan.amortizationSchedule[0].isMoratorium, true);
    assert.equal(plan.amortizationSchedule[1].isMoratorium, false);
    const last = plan.amortizationSchedule.at(-1);
    assert.ok(last.balance < 1, `Expected final balance < 1, got ${last.balance}`);
  });

  // 2. EMI math
  test('calculateEmi handles zero principal, zero rate, and standard amortization', () => {
    assert.equal(calculateEmi(0, 9.5, 5), 0);
    assert.equal(calculateEmi(120000, 0, 5), 2000);
    const emi = calculateEmi(200000, 9.5, 5);
    assert.ok(emi > 4100 && emi < 4300, `Unexpected EMI: ${emi}`);
  });

  // 3. Financial Engine reconciliation & accurate DSCR
  const sampleInput = {
    idea: 'Test Bakery',
    location: 'Madurai, Tamil Nadu',
    budget: 50000,
    businessScale: 'Standard Small Commercial Unit',
    premisesType: 'Rented Commercial Space',
    experienceLevel: 'Beginner / First-Time',
    entrepreneurCategory: 'Women',
    areaType: 'Rural',
    language: 'en',
  };

  const healthyTech = {
    itemUnitName: 'Loaf',
    unitSellingPrice: 50,
    unitVariableCost: 20,
    estimatedDailyUnits: 80,
    operatingDaysPerMonth: 26,
    setupTimeDays: 30,
    timeToFirstSaleDays: 38,
    capexBreakdown: [
      { item: 'Deck Oven', specification: 'Electric', amount: 120000 },
      { item: 'Mixer', specification: '20L', amount: 50000 },
      { item: 'Chiller', specification: '300L', amount: 60000 },
      { item: 'Fixtures', specification: 'SS table', amount: 30000 },
    ],
    opexFixedBreakdown: [
      { item: 'Shop Rent', amount: 10000 },
      { item: 'Helper Wage', amount: 12000 },
    ],
    rawMaterialNotes: 'Flour, yeast, butter, packaging',
    licenses: [
      { name: 'Udyam', authority: 'MSME', timelineDays: 2, criticality: 'Mandatory before opening' },
      { name: 'FSSAI', authority: 'FSSAI', timelineDays: 14, criticality: 'Mandatory before opening' },
      { name: 'Shop Act', authority: 'Labour Dept', timelineDays: 14, criticality: 'Mandatory before opening' },
    ],
  };

  test('computeFinancialEngine reconciles CapEx and Means of Finance to exact 100%', () => {
    const econ = computeFinancialEngine(sampleInput, healthyTech);
    const capexSum = econ.capexBreakdown.reduce((s, c) => s + c.amount, 0);
    assert.equal(econ.capex, 260000);
    assert.equal(capexSum, econ.capex);
    assert.equal(econ.marginEquity, 13000); // 5% special category
    assert.equal(econ.marginShortfall, 0);
    assert.equal(econ.marginEquity + econ.loanAmount, econ.capex);
    assert.equal(econ.variableOpex, 80 * 26 * 20);
    assert.equal(econ.fixedOpex, 22000);
    assert.equal(econ.monthlyOpex, econ.fixedOpex + econ.variableOpex);
    assert.ok(econ.dscr > 1.25);
  });

  test('computeFinancialEngine NEVER clamps weak DSCR or hides margin shortfall', () => {
    const weakTech = {
      ...healthyTech,
      unitSellingPrice: 22,
      unitVariableCost: 20,
      estimatedDailyUnits: 30,
    };
    const lowBudgetInput = { ...sampleInput, budget: 5000 };
    const econ = computeFinancialEngine(lowBudgetInput, weakTech);
    assert.ok(econ.dscr < 1.0, `Expected honest DSCR < 1.0, got ${econ.dscr}`);
    assert.equal(econ.dscrStatus, 'BELOW_THRESHOLD');
    assert.equal(econ.marginShortfall, 8000); // 13000 required - 5000 available
    assert.equal(econ.marginEquity + econ.loanAmount, econ.capex);

    const fakeMarket = {
      competitiveSaturation: 'High',
      viabilityBreakdown: { marketDemand: 40, competition: 30, operationalFit: 40, localFit: 40 },
    };
    const viability = computeViabilityScore(fakeMarket, econ);
    const { verdict } = runGuardrailAudit(econ, fakeMarket, weakTech, viability);
    assert.equal(verdict.passed, false);
    assert.ok(verdict.warnings.length >= 2);
  });

  test('recomputeEconomicsForTenure keeps EMI, profit, DSCR & payback consistent', () => {
    const base = computeFinancialEngine(sampleInput, healthyTech, { tenureYears: 5 });
    const y3 = recomputeEconomicsForTenure(base, 3);
    const y7 = recomputeEconomicsForTenure(base, 7);
    assert.ok(y3.monthlyEmi > base.monthlyEmi);
    assert.ok(base.monthlyEmi > y7.monthlyEmi);
    assert.ok(y7.dscr > base.dscr && base.dscr > y3.dscr);
    assert.ok(y7.netMonthlyProfit > base.netMonthlyProfit);
  });

  test('runSensitivitySimulation reacts accurately to price/cost/volume shocks', () => {
    const base = computeFinancialEngine(sampleInput, healthyTech);
    const flat = runSensitivitySimulation(base, {
      volumeMultiplierPct: 100,
      priceChangePct: 0,
      costInflationPct: 0,
    });
    assert.equal(flat.simMonthlyRevenue, base.monthlyRevenue);
    assert.equal(flat.simNetProfit, base.netMonthlyProfit);
    assert.equal(flat.simDscr, base.dscr);

    const stress = runSensitivitySimulation(base, {
      volumeMultiplierPct: 70,
      priceChangePct: -10,
      costInflationPct: 20,
    });
    assert.ok(stress.simNetProfit < base.netMonthlyProfit);
    assert.ok(stress.simDscr < base.dscr);
  });

  // 4. Scheme matching
  test('matchSchemes applies exact PMEGP rates and includes SVANidhi for micro kiosks', () => {
    const ruralSpecial = matchSchemes(sampleInput, 120000);
    const pmegp = ruralSpecial.find((s) => s.code === 'PMEGP');
    assert.equal(pmegp.subsidyPercent, 35);
    assert.equal(pmegp.marginRequired, 6000);
    assert.ok(ruralSpecial.some((s) => s.code === 'SVANIDHI'));

    const urbanGeneral = matchSchemes(
      { ...sampleInput, entrepreneurCategory: 'General', areaType: 'Urban' },
      500000
    );
    const pmegpUG = urbanGeneral.find((s) => s.code === 'PMEGP');
    assert.equal(pmegpUG.subsidyPercent, 15);
    assert.equal(pmegpUG.marginRequired, 50000);
    assert.ok(!urbanGeneral.some((s) => s.code === 'SVANIDHI'));
  });

  // 5. AHP Journey Readiness Engine
  test('AHP weights sum to ~1.0 and JourneyReadiness score stays bounded [0, 100]', () => {
    const weightSum = Object.values(ARCHETYPE_GLOBAL_WEIGHTS).reduce((s, w) => s + w, 0);
    assert.ok(Math.abs(weightSum - 1) < 0.002, `Expected AHP weight sum ~1, got ${weightSum}`);

    const r = EntrepreneurReadinessEngine.calculateScore(
      {
        industryExperienceYears: 10,
        managementExperience: 8,
        educationLevel: 7,
        recordKeepingHabits: 8,
        businessPlanning: 9,
        professionalAdviceAccess: 6,
        staffingPlanAdequacy: 8,
        needForAchievement: 9,
        riskTolerance: 7,
        selfConfidence: 8,
        familyBusinessBackground: 6,
        socioculturalSupport: 8,
        availableMarginCapital: 50000,
        stateName: 'Tamil Nadu',
      },
      true
    );
    assert.ok(r.overallScore >= 0 && r.overallScore <= 100);
    assert.equal(r.debug.factors.length, 12);
    assert.equal(r.readinessBand, 'Strong readiness');
  });

  console.log(`\nALL ${passed} UNIT TESTS PASSED.`);
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
