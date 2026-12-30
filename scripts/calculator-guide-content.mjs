const financialIds = new Set(`emi personalloan homeloan carloan loaneligibility loantenure interestrate loanprepayment amortization sip lumpsum cagr xirr roi compoundinterest simpleinterest incometax gst capitalgains hra tds taxsavings retirementcorpus retirementsip pension annuity retirementinflation savingsgoal fd rd emergencyfund inflation creditcardinterest minimumpayment debtpayoff debttoincome debtconsolidation rentvsbuy downpayment propertyappreciation stampduty homeloancost stockaverageprice stockreturn dividendyield portfolioreturn currency forexgainloss`.split(' '));

const healthIds = new Set('bmi bmr tdee calorietarget bodyfat macro protein waterintake heartratezone'.split(' '));
const datesIds = new Set('age time datedifference workingdays countdown'.split(' '));
const formulas = {
  percentage:'Part = rate ÷ 100 × whole. Reverse percentage = part ÷ whole × 100.',
  age:'Completed age is found by comparing birth date with today’s local calendar date, borrowing a month or day when needed. The output reports full years, remaining months and remaining days.',
  discount:'Savings = original price × discount rate. Discounted price = original price − savings. Tax is applied to the post-discount amount when entered.',
  unitprice:'Unit price = total price ÷ quantity. Compare like-for-like units before deciding which option is cheaper.',
  splitbill:'Share per person = (bill × (1 + tip rate ÷ 100)) ÷ number of people.',
  time:'Elapsed time = end time − start time; when end is earlier, the interval is treated as crossing midnight.',
  unitconverter:'The selected conversion factor maps one source unit to the target unit. Temperature and fuel-economy conversions use their specific non-linear or reciprocal relationships.',
  emi:'For a reducing-balance loan: EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1), where P is principal, r is periodic interest rate and n is number of payments.',
  personalloan:'Monthly EMI uses the reducing-balance formula with monthly rate = annual rate ÷ 12 ÷ 100 and n = tenure in months.',
  homeloan:'Financed principal = property value − down payment. Monthly EMI uses the reducing-balance formula; fees and lender-specific charges may be outside the estimate.',
  carloan:'Amount financed is based on price, down payment, trade-in, entered tax and fees; monthly payment uses the reducing-balance loan formula.',
  loaneligibility:'Estimated payment capacity starts from monthly income less existing EMI and applies the entered rate and tenure. A lender may use different debt ratios and underwriting rules.',
  loantenure:'The payment schedule solves the reducing-balance EMI equation for n, the number of monthly payments.',
  interestrate:'The estimate solves the reducing-balance EMI equation for the periodic interest rate using principal, payment and number of periods.',
  loanprepayment:'A lump-sum principal reduction lowers the balance used for future interest. Any savings depend on lender rules, timing and whether tenure or EMI is reduced.',
  amortization:'Each period’s interest = opening balance × periodic rate; principal repaid = payment − interest; closing balance = opening balance − principal repaid.',
  sip:'Future value sums each periodic contribution compounded for its remaining periods at the entered assumed return. Results vary with contribution timing and actual market performance.',
  lumpsum:'Future value = present investment × (1 + periodic return)^number of periods.',
  cagr:'CAGR = (final value ÷ initial value)^(1 ÷ years) − 1. It is a smoothed annual rate, not the year-by-year path.',
  xirr:'XIRR is the annualized discount rate that makes the dated cash flows’ net present value equal zero.',
  roi:'ROI = (current value − investment cost) ÷ investment cost × 100.',
  compoundinterest:'Future value = principal × (1 + annual rate ÷ compounding periods)^(periods × years).',
  simpleinterest:'Simple interest = principal × annual rate × time. Total = principal + interest.',
  incometax:'For AY 2026–27, apply each marginal slab to ordinary taxable income, subtract any applicable resident rebate or new-regime threshold relief, then add 4% cess. This estimate is for individuals under 60 and excludes surcharge and income taxed at special rates.',
  gst:'Exclusive price: GST = base × rate ÷ 100. Inclusive price: base = total ÷ (1 + rate ÷ 100), and GST = total − base. The two half-rate rows show the intra-state split. For an inter-state supply, use the total GST as the IGST amount.',
  capitalgains:'Gain/loss = sale value − purchase cost; tax treatment depends on asset class, holding period, jurisdiction, applicable dates and exemptions.',
  hra:'Potential HRA exemption is estimated from eligible salary, HRA received, rent and city inputs. The legally applicable calculation depends on current tax rules and supporting records.',
  tds:'Estimated withholding = payment amount × entered TDS rate. Actual rate and applicability depend on payment type, residency and current tax rules.',
  taxsavings:'Estimated tax effect compares entered eligible deductions with the selected tax basis. Eligibility limits and rules must be checked for the relevant year.',
  retirementcorpus:'The projection grows current savings and estimates future expenses using entered inflation and return assumptions over the years to retirement.',
  retirementsip:'The tool estimates periodic contributions required to reach the entered target using an assumed return and remaining time.',
  pension:'Estimated periodic withdrawal = corpus × entered annual withdrawal rate, adjusted by the calculator’s selected payout frequency.',
  annuity:'Payout is estimated from investment, assumed rate and payout term; real annuity quotes depend on provider, product and payout guarantees.',
  retirementinflation:'Future expense = current expense × (1 + inflation rate)^years.',
  savingsgoal:'Required contribution is calculated from target, current savings, time and assumed return; changing any assumption changes the result.',
  fd:'Maturity value uses principal, entered rate, tenure and compounding frequency. Bank terms, tax and premature-withdrawal rules are not included unless shown.',
  rd:'Recurring-deposit maturity estimates periodic deposits compounded at the entered rate and frequency; institution-specific day-count and payout rules can differ.',
  emergencyfund:'Target reserve = monthly essential expenses × selected number of months.',
  inflation:'Future cost = current cost × (1 + inflation rate)^years.',
  creditcardinterest:'Interest estimate applies the entered monthly rate to the outstanding balance. Issuers may calculate interest daily and add fees or new transactions.',
  minimumpayment:'The estimate applies the entered minimum-payment percentage to the outstanding balance; issuer floors, interest and fees can change the actual due.',
  debtpayoff:'The schedule applies monthly payment to interest first, then reduces principal until the estimated balance reaches zero.',
  debttoincome:'Debt-to-income ratio = monthly debt payments ÷ gross monthly income × 100.',
  debtconsolidation:'The estimate compares existing debt with a new payment based on the entered rate and term; fees and eligibility are excluded unless entered.',
  rentvsbuy:'The comparison projects rent and ownership costs over the selected horizon and compares them with entered assumptions for financing and alternative returns.',
  downpayment:'Down payment = property price × down-payment percentage; financed amount is the remainder.',
  propertyappreciation:'Annualized appreciation = (current value ÷ purchase price)^(1 ÷ years) − 1.',
  stampduty:'Estimated duty = property value × entered duty rate; local rules, registration fees and concessions may change the payable amount.',
  homeloancost:'Total projected loan cost combines scheduled payments and principal using the entered rate and tenure; lender fees may be additional.',
  profitmargin:'Profit = revenue − cost. Profit margin = profit ÷ revenue × 100.',
  grossmargin:'Gross profit = revenue − cost of goods sold. Gross margin = gross profit ÷ revenue × 100.',
  netmargin:'Net profit = revenue − entered expenses. Net margin = net profit ÷ revenue × 100.',
  markup:'Selling price = cost × (1 + markup rate). Markup is measured against cost, while margin is measured against selling price.',
  breakeven:'Break-even units = fixed costs ÷ (selling price per unit − variable cost per unit).',
  cashflow:'Net cash flow = total income − total expenses for the selected period.',
  businessroi:'Business ROI = profit ÷ invested capital × 100 for the values and period entered.',
  stockaverageprice:'Weighted average purchase price = total acquisition cost ÷ total shares held after the new purchase.',
  stockreturn:'Return = (sell price − buy price) × quantity, before fees and taxes unless included.',
  dividendyield:'Dividend yield = annual dividend per share ÷ share price × 100.',
  portfolioreturn:'Portfolio return = (current value − invested amount) ÷ invested amount × 100.',
  currency:'Converted amount = source amount × entered exchange rate. Rates fluctuate and the calculator does not represent a live guaranteed quote.',
  forexgainloss:'Gain/loss = amount × (sell rate − buy rate), before spreads, commissions and tax.',
  fraction:'Fractions are combined using a common denominator; the result is reduced by the greatest common divisor.',
  ratio:'A:B is scaled by a common factor. For A:B = C:x, x = B × C ÷ A when A is non-zero.',
  average:'Arithmetic mean = sum of entered values ÷ number of included values.',
  rounding:'The value is rounded to the requested decimal place using the displayed rounding rule.',
  powerroot:'Power = base raised to exponent. An nth root is the value whose nth power equals the input.',
  lcmhcf:'HCF is the greatest common divisor. LCM is the smallest positive common multiple of the entered integers.',
  npr_ncr:'Permutation: n! ÷ (n−r)!. Combination: n! ÷ (r! × (n−r)!).',
  linearequation:'For ax + b = c, x = (c − b) ÷ a when a is non-zero.',
  quadraticequation:'For ax² + bx + c = 0, discriminant D = b² − 4ac; roots = (−b ± √D) ÷ (2a).',
  trianglesolver:'Heron’s method uses s = (a+b+c)/2 and area = √(s(s−a)(s−b)(s−c)); the triangle inequality must hold.',
  circlecalc:'Circumference = 2πr. Area = πr².',
  spherecalc:'Volume = 4πr³/3. Surface area = 4πr².',
  cylindercalc:'Volume = πr²h. Curved surface area = 2πrh; total area also includes both circular ends.',
  conecalc:'Volume = πr²h/3. Slant height = √(r²+h²) for a right circular cone.',
  standarddeviation:'Standard deviation is the square root of variance; the result depends on whether the entered values are treated as a population or sample.',
  probabilitybasic:'For equally likely outcomes, probability = favourable outcomes ÷ total outcomes.',
  areacalc:'For a rectangle, area = length × width.',
  concretecalc:'Volume = length × width × depth. Add a practical allowance for waste and site conditions separately.',
  paintcalc:'Estimated litres = wall area ÷ stated coverage per litre; actual use depends on coats, surface and application.',
  tilecalc:'Base tile count = floor area ÷ area per tile; the entered wastage allowance adds extra material.',
  ohmslaw:'Ohm’s law: voltage = current × resistance. Power can be derived from the available electrical values.',
  electricitybill:'Estimated bill = consumed kWh × rate per unit + entered fixed charges.',
  batterybackup:'Approximate runtime uses battery energy × efficiency ÷ load; voltage, discharge limits, temperature and battery age affect real runtime.',
  bmi:'BMI = weight in kilograms ÷ height in metres squared. The screening categories are for adults aged 20 and older.',
  bmr:'The Mifflin–St Jeor equation estimates kcal/day as 10 × weight (kg) + 6.25 × height (cm) − 5 × age (years), plus 5 for the male coefficient or minus 161 for the female coefficient. The original study included adults aged 19–78.',
  tdee:'Estimated daily energy use = estimated BMR × selected activity factor.',
  calorietarget:'The target adjusts entered maintenance calories by the selected goal; safe needs vary with age, health, pregnancy and activity.',
  bodyfat:'The estimate uses entered BMI, age and sex in a population equation; it is not a direct body-composition measurement.',
  macro:'Daily macro grams are derived from the selected calorie target and diet split using 4 kcal/g for protein and carbohydrate and 9 kcal/g for fat.',
  protein:'Daily protein estimate = body weight × selected activity-related factor; individual medical needs can differ.',
  waterintake:'The output is a general fluid-planning estimate from entered weight and activity; climate, diet and medical conditions affect needs.',
  pace:'Pace = elapsed time ÷ distance. Keep distance and time units consistent.',
  heartratezone:'The estimated maximum heart rate and zone use an age-based exercise formula; individual safe intensity can differ substantially.',
  datedifference:'Calendar-day difference counts the interval between the two entered dates; inclusive counting can differ by one day.',
  workingdays:'Working-day count excludes the selected weekend pattern and any holidays entered or supported by the tool.',
  countdown:'Time remaining = target date/time − current date/time in the device’s local time zone.',
  fuelcost:'Fuel used = distance ÷ mileage. Fuel cost = fuel used × price per litre.',
  tripbudget:'Estimated trip total = transport + stay + food + activities; per-day amount divides by the entered trip length.',
  density:'Density = mass ÷ volume. Convert mass and volume to compatible units before comparing materials.',
  kinematics:'For constant acceleration: final velocity = initial velocity + acceleration × time; displacement = initial velocity × time + ½ × acceleration × time².',
  phcalc:'pH = −log₁₀([H⁺]) for hydrogen-ion concentration in mol/L under the stated approximation.',
  datastorage:'The converter applies the selected decimal or binary unit factor. Confirm whether the source uses 1000-based or 1024-based units.',
  downloadtime:'Transfer time ≈ file size in bits ÷ connection speed in bits per second; real throughput is usually lower than the advertised rate.',
  passwordentropy:'The estimate is based on character-set size and length: entropy ≈ length × log₂(pool size). It assumes random independent characters.',
  aitokencost:'Estimated cost = input tokens × input price per 1,000 + output tokens × output price per 1,000.',
  farmyield:'Estimated harvest = cultivated area × yield per unit area; actual yield depends on crop, season, soil and farm practice.',
  evrange:'Estimated distance = usable battery energy ÷ energy use per distance unit.',
  evchargingcost:'Estimated charging cost = energy added × tariff per kWh; charging losses and network fees may apply.',
  carbonfootprint:'Estimate = entered energy, travel and flight activity × the calculator’s stated emission factors. Factors vary by grid, vehicle and methodology.',
  milkledger:'Net period earnings = milk sales − milk purchase cost − spillage/returns − entered operating expenses, summed across the selected dates.',
  kiranainvoice:'Line total = quantity × unit price. The invoice then applies entered discount/tax and subtracts amount received to estimate balance.',
  retailmargin:'Gross profit per unit = selling price − cost. Margin uses selling price as denominator; discounts and tax are handled separately.',
  wholesaleretail:'The comparison calculates per-unit spread and margin at wholesale and retail prices, then scales by quantity.',
  shopinvoice:'Subtotal = quantity × item price. The invoice applies the entered discount and tax, then compares the total with cash received.',
  sweetbatch:'Batch cost per sellable unit = total ingredient, labour, overhead and packaging cost ÷ sellable output.',
  salonservice:'Period revenue estimates services and product sales; subtract staff commission and entered expenses to estimate earnings.',
  steelweight:'Weight estimate = material volume × density. Shape dimensions and density assumptions strongly affect the result.',
  welderquote:'Quote estimate = materials + consumables + labour + travel/overhead, then adds the entered profit margin.',
  metaltrade:'Estimated quote combines weight × rate, entered purity, stone value and making charge, then applies discount and tax inputs.',
  furniturejob:'Job cost sums materials, labour, finishing, delivery and overhead; target margin is calculated against the chosen selling-price basis.',
  marketplaceprofit:'Net per-order estimate = selling price − product, fees, shipping, packing, ads and returns allowance; total scales by order count.',
  onlinecompare:'Final price = item price + delivery + tax − coupon for each store; compare the same quantity and fee assumptions.',
  productpricing:'Landed unit cost combines purchase and freight/other costs. A target margin sets a price on selling price, not simply a markup on cost.',
  pharmacyinvoice:'Estimated gross margin = sale value after discount/tax handling − purchase cost. Confirm local tax and regulated pricing rules.',
  incomesummary:'Net period balance = opening balance + all entered income − all entered expenses.',
  networth:'Net worth = total assets at current estimated values − total outstanding liabilities.',
  debtstrategy:'The plan compares entered debt balances and rates under the selected snowball or avalanche order while applying minimums and extra payment.',
  recurringcost:'Periodized cost converts each entered payment frequency to a common period and totals the recurring commitments.',
  khataamount:'Outstanding balance = original amount − payments received (or made), with partial payments summed.',
  splitsettlement:'Each person’s net = fair share of the total − amount already paid; transfers settle positive and negative balances.',
  expensebook:'Operating balance = sales/income − stock, rent, wages, utilities, delivery and other entered expenses.',
  transportquote:'Trip cost combines fuel, tolls, permits, driver and load-based charges; unit basis depends on the entered tonnes and distance.',
  factorybatch:'Good-unit cost = total batch production cost ÷ good units produced; scrap reduces sellable yield and increases per-unit cost.',
  customcalc:'The result evaluates the custom formula entered using A–H inputs. Review the expression and units before relying on it.'
};

const examples = {
  percentage:'A shop marks a ₹2,500 item and offers 18% off. 18 ÷ 100 × ₹2,500 = ₹450 savings.',
  discount:'A ₹2,500 purchase with a 20% discount saves ₹500; tax, if entered, is calculated on the discounted subtotal.',
  unitprice:'A 3 kg pack costs ₹180. ₹180 ÷ 3 = ₹60 per kg, which can be compared with another pack price.',
  splitbill:'Four people split a ₹1,600 meal with a 10% tip: ₹1,760 total, or ₹440 each.',
  time:'A shift from 09:15 to 17:45 lasts 8 hours 30 minutes.',
  emi:'For ₹500,000 borrowed at 12% nominal annual interest over 60 monthly payments, the reducing-balance EMI is about ₹11,122 before lender fees.',
  personalloan:'Compare a 24-month and 36-month term at the same principal and rate; the longer term usually lowers each payment but raises total interest.',
  homeloan:'A ₹6,000,000 property with a ₹1,200,000 down payment leaves ₹4,800,000 before any fees to use as the loan principal.',
  cagr:'An investment rising from ₹100,000 to ₹144,000 over two years has CAGR of 20% per year.',
  roi:'Buying equipment for ₹50,000 and valuing it at ₹60,000 gives a 20% simple ROI before operating costs.',
  compoundinterest:'₹10,000 at 10% compounded annually for 2 years becomes ₹12,100 before tax or fees.',
  simpleinterest:'₹10,000 at 10% simple annual interest for 2 years earns ₹2,000 interest.',
  gst:'At an entered 18% GST rate on a taxable value of ₹1,000, the tax component is ₹180 and the total is ₹1,180.',
  debttoincome:'If monthly debt payments are ₹18,000 and gross monthly income is ₹60,000, DTI is 30%.',
  profitmargin:'A product sells for ₹1,000 and costs ₹700. Profit is ₹300 and margin is 30% of revenue.',
  grossmargin:'Revenue of ₹100,000 less ₹60,000 cost of goods sold gives ₹40,000 gross profit and 40% gross margin.',
  markup:'A ₹500 cost with a 40% markup gives a ₹700 selling price before tax.',
  breakeven:'With ₹30,000 fixed cost and ₹100 contribution per unit, break-even is 300 units.',
  bmi:'At 70 kg and 1.75 m, BMI = 70 ÷ 1.75² ≈ 22.9; interpretation depends on age and clinical context.',
  datedifference:'Entering 1 March and 10 March returns the elapsed calendar-day interval; inclusive counting may add one day.',
  fuelcost:'For a 300 km drive at 15 km/L, fuel use is 20 L; multiply by the entered price per litre.',
  density:'A 2 kg sample occupying 0.001 m³ has density 2,000 kg/m³.',
  kinematics:'Starting at 0 m/s and accelerating at 2 m/s² for 5 seconds gives 10 m/s final velocity under constant acceleration.',
  pace:'Running 5 km in 30 minutes gives a pace of 6 minutes per kilometre.',
  electricitybill:'Using 250 kWh at ₹8 per kWh gives ₹2,000 variable charges before the entered fixed charges.',
  batterybackup:'A 12 V, 100 Ah battery stores a nominal 1,200 Wh; usable runtime is lower after efficiency and discharge limits.',
  milkledger:'For a 30-day period, enter daily litres and per-litre buy/sell prices, then subtract returns, spillage and operating expenses.',
  kiranainvoice:'Add each item’s quantity and unit price; for example 2 packs × ₹50 and 3 packs × ₹20 creates a ₹160 subtotal before discounts/tax.',
  retailmargin:'If cost is ₹80 and selling price is ₹100, gross profit is ₹20 per unit and gross margin is 20%.',
  marketplaceprofit:'A ₹1,000 order with ₹600 product cost and ₹100 each for fees, shipping and ads leaves ₹100 before other overhead.',
  networth:'Assets of ₹1,000,000 less loans and card balances of ₹350,000 gives estimated net worth of ₹650,000.',
  factorybatch:'A ₹50,000 batch yielding 1,000 good units costs ₹50 per sellable unit before packaging or other costs not entered.',
  onlinecompare:'Store A: ₹900 item + ₹50 delivery − ₹100 coupon = ₹850 before any entered tax; calculate the same for Store B.',
  recurringcost:'A ₹500 monthly plan and ₹1,200 annual plan total ₹600 per month equivalent, or ₹7,200 per year.',
  phcalc:'A hydrogen-ion concentration of 0.001 mol/L corresponds to pH 3 using −log₁₀([H⁺]).',
  downloadtime:'A 100 MB file over a 20 Mbps connection has an ideal transfer time of about 40 seconds before network overhead.',
  aitokencost:'At ₹1 per 1K input tokens and ₹3 per 1K output tokens, 2K input + 1K output tokens costs ₹5.',
  evchargingcost:'Adding 40 kWh at ₹8 per kWh costs ₹320 before charging losses or network fees.'
};

const categorySets = {
  finance: financialIds,
  health: healthIds,
  dates: datesIds,
  business: new Set('profitmargin grossmargin netmargin markup breakeven cashflow businessroi milkledger kiranainvoice retailmargin wholesaleretail shopinvoice sweetbatch salonservice steelweight welderquote metaltrade furniturejob marketplaceprofit onlinecompare productpricing pharmacyinvoice incomesummary networth debtstrategy recurringcost khataamount splitsettlement expensebook transportquote factorybatch'.split(' ')),
  science: new Set('density kinematics phcalc ohmslaw electricitybill batterybackup datastorage downloadtime passwordentropy aitokencost evrange evchargingcost carbonfootprint'.split(' ')),
  math: new Set('fraction ratio average rounding powerroot lcmhcf npr_ncr linearequation quadraticequation trianglesolver circlecalc spherecalc cylindercalc conecalc standarddeviation probabilitybasic areacalc concretecalc paintcalc tilecalc'.split(' ')),
  travel: new Set('pace fuelcost tripbudget'.split(' '))
};

const groupInfo = {
  finance:{label:'Money & finance',disclaimer:'Planning estimate only. This page is educational, not financial, tax, credit or investment advice. Rates, eligibility, tax rules, fees and actual product terms can change. Verify current details with the relevant lender, tax authority or regulated adviser before acting.',sources:[['Reserve Bank of India','https://www.rbi.org.in/'],['SEBI Investor Education','https://investor.sebi.gov.in/'],['Income Tax Department of India','https://www.incometax.gov.in/'],['GST Portal','https://www.gst.gov.in/']]},
  health:{label:'Health & wellness',disclaimer:'General educational estimate, not a diagnosis or medical advice. These equations can be inaccurate for individuals and are not a substitute for a clinician’s assessment. Seek professional guidance for symptoms, treatment, pregnancy, eating concerns or conditions that affect nutrition or exercise.',sources:[['WHO: Body mass index','https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index'],['CDC: Adult BMI categories','https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html'],['American Heart Association: Target heart rates','https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates'],['NIH Office of Dietary Supplements','https://ods.od.nih.gov/']]},
  dates:{label:'Date & time',disclaimer:'Date results follow the selected calendar dates and device time zone. Confirm local public holidays, daylight-saving changes and employer-specific rules when the result affects deadlines, payroll or travel.',sources:[]},
  business:{label:'Business & work',disclaimer:'A planning estimate based only on the values entered. It does not include costs, tax, returns, fees or legal requirements unless you enter them. Check local tax rules, supplier invoices and accounting records before issuing a final quote or filing.',sources:[['GST Portal','https://www.gst.gov.in/'],['Income Tax Department of India','https://www.incometax.gov.in/']]},
  science:{label:'Science & engineering',disclaimer:'Educational estimate using the displayed model and entered units. Real installations and measurements can involve tolerances, material variation and safety limits; use qualified engineering guidance for design or safety-critical work.',sources:[['NIST: SI units','https://www.nist.gov/pml/owm/metric-si/si-units'],['BIPM: SI Brochure','https://www.bipm.org/en/publications/si-brochure']]},
  math:{label:'Math & geometry',disclaimer:'The result follows the formula and assumptions shown. Check that inputs use compatible units and that the mathematical conditions for the selected method are met.',sources:[]},
  travel:{label:'Travel & movement',disclaimer:'A planning estimate from the entered distance, time, mileage or budget. Traffic, route, weather, fees and actual vehicle efficiency can change real-world results.',sources:[]},
  general:{label:'Everyday calculator',disclaimer:'Check that all inputs use the units and assumptions you intend. The calculator provides an estimate from the values entered.',sources:[]}
};

const familyFormula = {
  math:'The calculator applies the named arithmetic or geometry relationship to the entered values. The exact equation and any domain restrictions are shown above.',
  dates:'The calculator compares the entered calendar or time values and applies the displayed counting convention.',
  finance:'The calculator uses the entered rate, amount and period under the methodology shown above; provider-specific fees and rules can differ.',
  health:'The estimate uses a standard population equation with the inputs shown; it is not a direct measurement and may not fit every person.',
  business:'The result totals the cost, revenue or quantity components entered and applies the margin, tax or period convention described above.',
  science:'The calculator applies the displayed physical relationship after interpreting the entered quantities in compatible units.',
  travel:'The estimate divides or combines entered distance, time, rate and cost values using the stated unit convention.',
  general:'The calculator applies the relationship described above to the values you enter.'
};

function categoryFor(id){return Object.entries(categorySets).find(([,set])=>set.has(id))?.[0]||'general'}
function sampleForField(field,index,toolId){
  const label=String(field.label||'').toLowerCase();
  const overrides={
    unitprice:{price:'₹180',quantity:'3'},
    splitbill:{total:'₹1,600',people:'4'},
    personalloan:{months:'36 months'},
    interestrate:{months:'60 months'},
    loaneligibility:{income:'₹60,000',existingEmi:'₹10,000'},
    retirementcorpus:{currentAge:'35 years',retireAge:'60 years',monthlyExpense:'₹30,000'},
    rd:{monthly:'₹5,000'},
    emergencyfund:{monthlyExpenses:'₹30,000',targetMonths:'6 months'},
    debtpayoff:{payment:'₹15,000'},
    debttoincome:{monthlyDebt:'₹18,000',monthlyIncome:'₹60,000'},
    waterintake:{exercise:'30 min/day'},
    pace:{time:'30 minutes'},
    carbonfootprint:{electricity:'250 kWh/month',carKm:'500 km/month',flightHours:'3 hours/month'},
    electricitybill:{units:'250 kWh',rate:'₹8/unit',fixed:'₹100'},
    batterybackup:{load:'100 W',voltage:'12 V',ah:'100 Ah',efficiency:'85%'},
    tdee:{bmr:'1,500 kcal/day'},
    calorietarget:{tdee:'2,000 kcal/day'},
    bodyfat:{bmi:'22.9',age:'35 years'},
    heartratezone:{age:'35 years',resting:'70 bpm'},
    fuelcost:{distance:'300 km',mileage:'15 km/L',price:'₹100/L'},
    tripbudget:{transport:'₹5,000',stay:'₹6,000',food:'₹3,000',activities:'₹2,000',days:'3 days'},
    aitokencost:{inputTokens:'2,000 tokens',outputTokens:'1,000 tokens',inputPrice:'₹1/1K',outputPrice:'₹3/1K'},
    milkledger:{litres:'20 L/day',sellRate:'₹50/L',buyRate:'₹35/L',waste:'1 L/day',expenses:'₹300/day'},
    salonservice:{services:'8 services/day',ticket:'₹500/service',products:'₹1,500/day',days:'26 days/month'},
    welderquote:{material:'₹8,000',consumables:'₹1,000',hours:'5 hours',hourRate:'₹800/hour',overhead:'₹1,000'},
    stockaverageprice:{existingShares:'10 shares',existingPrice:'₹100/share',newShares:'5 shares',newPrice:'₹120/share'},
    kiranainvoice:{q1:'2',p1:'₹50/unit',q2:'3',p2:'₹20/unit',q3:'0',p3:'₹0/unit',q4:'0',p4:'₹0/unit',q5:'0',p5:'₹0/unit',paid:'₹160'},
    retailmargin:{qty:'10 units',cost:'₹80/unit',price:'₹100/unit',discount:'0%',tax:'0%'},
    wholesaleretail:{cost:'₹60/unit',wholesale:'₹75/unit',retail:'₹100/unit',qty:'50 units'},
    shopinvoice:{qty:'2 items',price:'₹50/item',discount:'0%',tax:'0%',paid:'₹100'},
    sweetbatch:{yield:'100 pieces/kg',batch:'10 kg',ingredients:'₹3,000',labor:'₹1,000',fuel:'₹500',packaging:'₹500',price:'₹60/piece'},
    steelweight:{dimension1:'100 mm',dimension2:'5 mm',length:'6 m',qty:'10 pieces',density:'7,850 kg/m³',rate:'₹80/kg'},
    pharmacyinvoice:{qty:'10 packs',cost:'₹80/pack',price:'₹100/pack',discount:'0%',tax:'0%'},
    transportquote:{distance:'100 km',mileage:'5 km/L',fuel:'₹100/L',toll:'₹500',driver:'₹1,500',load:'5 tonnes',rate:'₹2/tonne-km'},
    factorybatch:{material:'₹10,000',labor:'₹5,000',power:'₹2,000',packaging:'₹1,000',overhead:'₹2,000',quantity:'1,000 units',scrap:'50 units',price:'₹40/unit'},
    incomesummary:{opening:'₹20,000',salary:'₹50,000',business:'₹10,000',rental:'₹5,000',otherIncome:'₹2,000',housing:'₹15,000',groceries:'₹8,000',utilities:'₹2,000',transport:'₹3,000',health:'₹1,000',education:'₹2,000',emi:'₹7,000',insurance:'₹2,000',subscriptions:'₹1,000',shopping:'₹3,000',dining:'₹2,000',family:'₹4,000',travel:'₹3,000',otherExpense:'₹1,000',days:'30 days'},
    networth:{cash:'₹20,000',bank:'₹100,000',deposits:'₹200,000',investments:'₹150,000',retirement:'₹300,000',property:'₹3,000,000',vehicles:'₹300,000',businessAssets:'₹100,000',jewellery:'₹100,000',otherAssets:'₹50,000',homeLoan:'₹1,500,000',vehicleLoan:'₹100,000',personalLoan:'₹50,000',educationLoan:'₹0',cards:'₹20,000',businessDebt:'₹200,000',otherDebt:'₹10,000'},
    expensebook:{sales:'₹50,000',rent:'₹8,000',staff:'₹10,000',stock:'₹15,000',utility:'₹2,000',transport:'₹3,000',other:'₹2,000',days:'30 days'},
    debtstrategy:{min1:'₹5,000/month',min2:'₹3,000/month',min3:'₹2,000/month',extra:'₹2,000/month'}
  };
  if(overrides[toolId]?.[field.key])return overrides[toolId][field.key];
  if(field.type==='date'){
    if(/birth|dob/.test(label))return '1 Jan 1990';
    if(/end|final|target/.test(label))return '31 Jan 2026';
    return '1 Jan 2026';
  }
  if(field.type==='time')return index===0?'09:00':'17:30';
  if(field.type==='pills'){
    if(/residen/.test(label))return 'Resident';
    if(/regime/.test(label))return 'New regime';
    if(/city/.test(label))return 'Metro';
    if(/holding/.test(label))return '12 months';
    if(/type/.test(label))return 'Exclusive';
    if(/weekend/.test(label))return 'Saturday–Sunday';
    return 'Select the option that fits';
  }
  if(field.type==='select'){
    if(/compounding|frequency/.test(label))return 'Monthly';
    if(/gst rate/.test(label))return '18%';
    if(/unit/.test(label))return 'kg';
    if(/tax slab/.test(label))return 'Select applicable slab';
    return 'Select the option that fits';
  }
  const curated={
    carloan:['₹800,000','₹160,000','₹0','5%','₹15,000','9%','5 years'],
    homeloan:['₹6,000,000','₹1,200,000','9%','20 years'],
    emi:['₹500,000','12%','5 years'],
    sip:['₹5,000','10 years','12%'],
    xirr:['₹10,000','1 Jan 2025','₹12,000','1 Jan 2026'],
    incometax:['₹1,200,000','New regime','Resident'],
    hra:['₹50,000','₹15,000','₹20,000','Metro'],
    gst:['₹1,000','18%','Exclusive'],
    percentage:['18','₹2,500'],
    discount:['₹2,500','20%','0%']
  };
  if(curated[toolId]?.[index])return curated[toolId][index];
  const explicitUnit=label.match(/\((days?|months?|years?|minutes?|mins?|hours?|hrs?|seconds?|secs?|km|cm|mm|m|kg|g|litres?|liters?|l|kwh|wh|v|a|m²|m³)\)/);
  if(/exercise/.test(label)&&/min/.test(label))return '30 min/day';
  if(/litres?|liters?|\bl\/|\bl\)/.test(label))return /spillage|return|wastage/.test(label)?'1 L/day':'20 L/day';
  if(/kwh/.test(label))return '250 kWh/month';
  if(/flight.*hours?|hours?.*flight/.test(label))return '3 hours/month';
  if(/labou?r rate|wage rate|rate\s*\/\s*hour/.test(label))return '₹800/hour';
  if(explicitUnit){
    const unit=explicitUnit[1];
    if(/day/.test(unit))return '30 days';
    if(/month/.test(unit))return '12 months';
    if(/year/.test(unit))return '5 years';
    if(/minute|min/.test(unit))return '30 minutes';
    if(/hour|hr/.test(unit))return '5 hours';
    if(/second|sec/.test(unit))return '5 seconds';
    if(/km/.test(unit))return '100 km';
    if(/mm/.test(unit))return '100 mm';
    if(/cm/.test(unit))return '10 cm';
    if(/^m$/.test(unit))return '10 m';
    if(/kg/.test(unit))return '70 kg';
    if(/^g$/.test(unit))return '500 g';
    if(/litre|liter|^l$/.test(unit))return '20 L';
    if(/kwh/.test(unit))return '250 kWh';
    if(/\bm³/.test(unit))return '1 m³';
    if(/\bm²/.test(unit))return '100 m²';
    if(/^v$/.test(unit))return '12 V';
    if(/^a$/.test(unit))return '2 A';
  }
  if(/height/.test(label))return '170 cm';
  if(/weight|mass/.test(label))return '70 kg';
  if(/birth|start date|period start/.test(label))return '1 Jan 2026';
  if(/end date|target date|period end/.test(label))return '31 Jan 2026';
  if(/time\s*\(.*minutes?|\bminutes?\b/.test(label))return '30 minutes';
  if(/\bhours?\b/.test(label))return '5 hours';
  if(/period length.*days|number of days|\bdays?\b/.test(label))return '30 days';
  if(/distance|distance.*\(.*km|\bkm\b/.test(label))return '100 km';
  if(/rate|return|interest|tax|discount|margin|markup|commission|inflation|wastage|efficiency|purity|yield|tip|percent|%/.test(label))return /tax|discount|tip|wastage/.test(label)?'5%':'10%';
  if(/year|tenure|duration|period/.test(label))return /month/.test(label)?'36 months':'5 years';
  if(/month/.test(label)&&/target|tenure|duration|period|months\b/.test(label))return '12 months';
  if(/per day|\/day/.test(label)&&/service|unit|piece|order|count/.test(label))return '8 per day';
  if(/\bage\b/.test(label))return '35 years';
  if(/\bemi\b|installment/.test(label))return '₹11,000';
  if(/quantity|people|units|orders|pieces|count|number/.test(label))return '3';
  if(/voltage/.test(label))return '12 V';
  if(/frequency/.test(label))return 'Monthly';
  if(/salary|income|revenue|price|cost|amount|balance|payment|expense|investment|principal|value|budget|capital|bill|sales|cash|property|loan|deposit|fund|fee|charge|spend|wage|rate per|tariff|rent|stock|purchase|sale|profit|asset|liabilit|target|goal/.test(label)){
    if(categoryFor(toolId)==='math'||categoryFor(toolId)==='science'||categoryFor(toolId)==='health'||categoryFor(toolId)==='dates'||toolId==='unitconverter'||toolId==='currency')return '100';
    if(/per day|\/day|per month|\/month/.test(label))return '₹1,500';
    return '₹50,000';
  }
  if(/file size/.test(label))return '100 MB';
  if(/speed/.test(label))return '20 Mbps';
  if(/area/.test(label))return '100 m²';
  if(/length|width|height|depth|radius/.test(label))return '10 m';
  if(/volume/.test(label))return '1 m³';
  if(categoryFor(toolId)==='finance'||categoryFor(toolId)==='business')return '₹50,000';
  if(/token/.test(label))return '2,000';
  return '100';
}
const toolSources = {
  bmi: [['CDC adult BMI categories', 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html']],
  bmr: [['Mifflin–St Jeor primary study', 'https://pubmed.ncbi.nlm.nih.gov/2305711/']],
  gst: [['GST Council guidance on rate changes', 'https://gstcouncil.gov.in/en/frequently-asked-questions-faqs-decisions-56th-gst-council-held-new-delhi']],
  incometax: [['Income Tax Department AY 2026–27 slabs and rebates', 'https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1']],
};

const toolSummaries = {
  percentage: 'Find a percentage of an amount, or see what percent one number represents of another.',
  emi: 'Estimate a monthly loan payment, total interest and annual balance from the principal, annual rate and tenure.',
  gst: 'Add GST to a base price or extract tax from a tax-inclusive total using the rate you choose.',
  sip: 'Estimate the growth of monthly investments using your contribution, time horizon and assumed annual return.',
  age: 'Find completed years, months and days between a birth date and today, including leap-year dates.',
  bmi: 'Calculate adult body mass index using kilograms and centimetres, with the corresponding screening category.',
  bmr: 'Estimate resting energy expenditure in kcal/day using the Mifflin–St Jeor equation.',
  incometax: 'Estimate Indian income tax for AY 2026–27 using ordinary taxable income, regime and residential status.',
  unitconverter: 'Convert between units of length, mass, temperature and other measurements using the selected input and output units.',
};

function contentFor(tool){
  const group = categoryFor(tool.id);
  const info = {...groupInfo[group], sources: toolSources[tool.id] || groupInfo[group].sources};
  const fields = (tool.fields || []).map(field => field.label);
  const sampleInputs=(tool.fields||[]).map((field,index)=>({label:field.label,value:sampleForField(field,index,tool.id)}));
  const first=fields[0]||'the first value',second=fields[1]||'the next value';
  const formula=formulas[tool.id]||familyFormula[group];
  const example=examples[tool.id]||`A practical ${tool.name.toLowerCase()} check starts with ${first.toLowerCase()} and ${second.toLowerCase()}. Use the sample inputs below as a starting scenario, run them in the calculator, then change one input at a time to see which assumptions move the result.`;
  const use = toolSummaries[tool.id] || `Use ${tool.name} to compare results using ${fields.slice(0, 3).map(field => field.toLowerCase()).join(', ') || 'your own values'}.`;
  const readingResult=`Read the output in the unit and period implied by ${fields.slice(0,3).map(x=>x.toLowerCase()).join(', ')||'your entered values'}. Check that the sign, scale and time basis match your question; the formula above shows which inputs drive the result.`;
  const steps=[
    `Enter ${first.toLowerCase()} in the calculator above, using the unit or date format shown.`,
    fields.length>1?`Enter ${second.toLowerCase()} and any remaining values that apply to your situation.`:'Enter the required date or value, then check the displayed output.',
    fields.length > 1 ? 'Review the result, then change one input at a time to compare scenarios.' : 'Review the result before resetting the field for your next calculation.'
  ];
  const qas=[
    {q:`How does the ${tool.name} calculate its result?`,a:`${formula} The page’s input list describes the values and options the SevenTask calculator uses.`},
    {q:`Which ${tool.name} inputs should I check first?`,a:`Start with ${first.toLowerCase()}${fields.length>1?` and ${second.toLowerCase()}`:''}. Match the unit and period shown in the calculator; a rate entered for the wrong time basis can change the result.`},
    {q:`Can I compare different ${tool.name.toLowerCase()} scenarios?`,a:fields.length > 1 ? `Keep the other inputs fixed and change ${second.toLowerCase()} to see how it affects the result.` : `Change ${first.toLowerCase()} and compare the new result with the previous one.`},
    {q:`What can make a ${tool.name.toLowerCase()} estimate differ from a real result?`,a:info.disclaimer}
  ];
  return {group,info,formula,example,use,readingResult,steps,qas,sampleInputs,hasWorkedExample:Boolean(examples[tool.id])};
}

export {categoryFor,contentFor,categorySets,groupInfo,formulas,examples};
