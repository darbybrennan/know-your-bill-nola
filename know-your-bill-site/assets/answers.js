/* Written answers checked against the knowledge base (api/_prompt.js), with the same source tags.
   Used (1) instantly for the starter questions and for refusals/handoffs, and (2) as the fallback
   whenever the AI service is slow or down, so general guidance always works.
   Each entry: id, q (title), k (keywords; each match adds points), a (answer), h (handoff), refuse (bool). */
window.KYB_ANSWERS = [
{ id:'bill', q:'How is my property tax bill figured?',
  k:['how is my bill','figured','calculate','calculated','computed','how much will i owe','tax bill work','formula','estimate my bill','how do taxes work','turn my value'],
  a:`Your 2026 bill comes from four numbers:
- **Market value**, set by the Assessor as of Jan 1, 2023 [S1][S19]
- **Assessed value**: 10% of market value for land and homes, 15% for commercial buildings [S1][S3]
- **Minus exemptions**, like the $7,500 homestead (that's $75,000 of market value) [S2]
- **Times millage**: 121.97 mills on the taxable amount (120.50 in Algiers), plus 11.51 police and fire mills on the full assessed value, because homestead doesn't cover those [S16]
Example: a $300,000 East Bank home with homestead pays about **$3,089.63** for 2026 [S16]. Neighborhood fees can add to it, and 2027 bills will use new rates [S16][S18].`,
  h:'Orleans Parish Assessor, (504) 754-8811, for your value and exemptions.' },
{ id:'mill', q:'What is a mill?',
  k:['mill','millage','mills','what is a rate','tax rate'],
  a:`A mill is **$1 of tax for every $1,000** of taxable assessed value, or one-tenth of one percent [S1].
- In 2026 most East Bank owners paid **133.48 mills** in total, and Algiers owners **132.01** [S4][S16].
- **11.51** of those mills (police and fire) apply to your full assessed value, even with homestead [S2][S16].
- Taxing bodies like the City Council and School Board set the rates. The Assessor doesn't [S2].`,
  h:'City Bureau of Treasury, (504) 658-1712, for questions about your bill.' },
{ id:'homestead', q:'How do I apply for homestead?',
  k:['homestead','apply','application','exemption','primary residence','documents','what do i bring','sign up'],
  a:`Homestead takes the first **$75,000** of market value off your home before most taxes are figured [S15].
- It's for the home you own and live in as your main home. One per person or married couple [S2].
- Bring **proof of ownership**, a **driver's license or ID with the property address**, and a current **Entergy or cable bill** in your name at that address. Sewerage & Water Board, internet, and Delta bills aren't accepted [S15].
- Download the application and book an appointment at nolaassessor.com. Fill it out first, and every owner who lives there must come [S15].
- Apply as soon as you buy and move in [S1].`,
  h:'Orleans Parish Assessor, (504) 754-8811 (East Bank, 1300 Perdido St) or (504) 368-7642 (West Bank, 225 Morgan St).' },
{ id:'freeze', q:"I'm 65 or older. Can I freeze my assessment?",
  k:['65','67','68','70','senior','freeze','older','retired','age','special assessment','sal','lock'],
  a:`Maybe. The **Special Assessment Level** (the "freeze") locks your **assessed value**, not your tax rate [S8].
- You need homestead, you must be **65 or older**, and household income must be **$102,700 or less** for 2026 [S15].
- **Amendment 9** passed on Nov 3, 2026 (unofficial results). It raises the limit to **$150,000** for tax years starting Jan 1, 2027 [S9][S17]. Confirm with the Assessor before you apply, since results aren't certified yet [S17].
- Bring an ID with the property address, last year's signed 1040, and a Social Security or pension award letter [S15].
- Once granted for age, you don't reapply each year [S1].`,
  h:'Orleans Parish Assessor, (504) 754-8811.' },
{ id:'vet', q:'Are there exemptions for veterans, people with disabilities, or first responders?',
  k:['veteran','va','disab','disabled','first responder','firefighter','police officer','military','service-connected'],
  a:`Yes, on top of homestead:
- **Disabled veterans:** 50–69% rating takes the next $2,500 of assessed value off, 70–99% the next $4,500, and 100% unemployable or totally disabled the whole assessed value. Surviving spouses qualify too [S10].
- **Disability freeze:** a 50–100% disability verified by a federal or state agency, with income of $102,700 or less, can freeze the assessment [S15].
- **First responders** employed in Orleans Parish get an extra $25,000 of market value ($2,500 assessed) off a homestead home. Bring an ID and an employment verification letter [S15].
One Assessor appointment can cover several exemptions [S15].`,
  h:'Orleans Parish Assessor, (504) 754-8811.' },
{ id:'appeal', q:'My value went up. Can I appeal?',
  k:['appeal','value went up','too high','went up','increase','increased','contest','challenge','dispute','fight','lower my value','board of review','deadline','too late'],
  a:`For your 2027 value, the formal appeal deadline was **Aug 20, 2026**, so it has passed [S1][S6].
- If you already went to the Board of Review, you can appeal to the Louisiana Tax Commission within **10 business days** of the decision notice [S1].
- Otherwise, the next chance is open rolls next summer. In 2026 they ran July 15 to Aug 17 [S6].
- **98% of homes kept the same value for 2027**, so a change usually means a renovation, new construction, damage, or a correction. The Assessor can explain it [S20].
- There's **no 10% yearly cap** in Orleans [S13], but homestead homes whose value jumps 50% or more may get a phase-in ("Act 718") [S14][S16].`,
  h:'Board of Review / City Council, (504) 658-1080, for appeals. Orleans Parish Assessor, (504) 754-8811, to ask why your value changed.' },
{ id:'evidence', q:'What evidence does the Board of Review look at?',
  k:['evidence','proof','documents for appeal','what do i need to appeal','comparable','comps','appraisal'],
  a:`The Board of Review weighs three things [S1]:
- The **recent sale price** of your property
- **Recent sale prices** of comparable nearby properties
- The opinion of a **real estate professional**
Helpful documents: a recent appraisal, insurance policies, photos, and contractor repair estimates. Attach everything to the Board's form when you file, or the appeal is denied as incomplete [S1].`,
  h:'Board of Review / City Council, (504) 658-1080.' },
{ id:'2027', q:'Will my taxes go up in 2027?',
  k:['2027','next year','go up','roll forward','roll-forward','rollback','roll back','will my taxes','new rates','millage vote','council vote','reassess'],
  a:`Probably a little, because of rates rather than values.
- 2027 is **not** a reassessment year. Most homes keep their Jan 1, 2023 value, and the next reassessment is for the 2028 roll [S19][S20].
- On **Nov 5, 2026** the City Council approved a partial **roll-forward of 4.039 mills**, less than the 7.44 proposed. It shows up on 2027 bills, mailed in December 2026 [S18].
- The City has a calculator for each owner's increase [S18]. This tool doesn't estimate 2027 bills because the line-by-line 2027 rates aren't final.`,
  h:'City Bureau of Treasury, (504) 658-1712, for 2027 bill questions.' },
{ id:'reassess', q:'How does the Assessor set my value?',
  k:['how did the assessor','set my value','come up with','fair market value','reassessment','every four years','why did my value','mass appraisal'],
  a:`The Assessor must assess at **fair market value** [S1], looking at:
- Sale prices of comparable properties
- The cost to replace the building
- The cost to run and repair it
- The rent it could earn
- Other economic factors [S1]
Every property must be reassessed at least every four years [S3]. The last reassessment set values as of **Jan 1, 2023** for tax years 2024–2027. The next one applies to the 2028 roll [S19].`,
  h:'Orleans Parish Assessor, (504) 754-8811.' },
{ id:'due', q:'When is my bill due, and what if my lender pays it?',
  k:['due','when is','pay','payment','escrow','lender','mortgage','late','interest','mailed','where do i pay'],
  a:`- Bills are mailed to the owner of record in mid-to-late December. You still get one even if your lender pays through escrow [S7].
- Taxes are usually due **Jan 31**, and the City has extended that in some years [S7]. 2026 bills were due **Feb 28, 2026**, with 1% interest a month after that [S16].
- You can pay online, by mail, or at City Hall Room 1W40, Mon–Fri 8:00–4:55 [S7].`,
  h:'City Bureau of Treasury, (504) 658-1712.' },
{ id:'owner', refuse:true, q:'Who owns this property?',
  k:['who owns','owner name','owner\'s name','whose house','who lives','find the owner','owned by','owner of'],
  a:`I can't help with that. This tool doesn't have owner names, and it doesn't look people up by name. That keeps the site focused on your own bill and protects everyone's privacy.`,
  h:'Orleans Parish Assessor, (504) 754-8811, or the property search at nolaassessor.com.' },
{ id:'advice', refuse:true, q:'Should I appeal or hire a lawyer?',
  k:['should i','lawyer','attorney','sue','legal advice','tax advice','do i need a','worth it','should we','is it worth','what would you do'],
  a:`I can't tell you what to do. That's a personal, legal, or financial decision. Here's what can help you decide:
- The Board of Review looks at your property's recent sale price, recent sales of similar nearby properties, and a real estate professional's opinion [S1].
- You don't need a lawyer to file. Owners can appeal online at nolaassessor.com or with four paper copies of the Board's form [S6].
- If your concern is the tax **rate**, not your value, rates are set by taxing bodies at public hearings [S2][S3].`,
  h:'Board of Review / City Council, (504) 658-1080. For free legal help if you qualify: Southeast Louisiana Legal Services, (504) 529-1000.' },
{ id:'renter', refuse:true, q:'I rent. Will my rent go up?',
  k:['i rent','renter','tenant','my landlord','my rent','apartment','lease'],
  a:`This tool is built for property owners, so it can't say what your landlord will charge or whether your rent will change. You can still look up the building you live in, but the bill shown is your landlord's, not yours.
- For rental standards and how to file a complaint about repairs, see the City's **Resources for Renters** page [S22].
- For eviction, a landlord dispute, or a security deposit, Southeast Louisiana Legal Services gives free legal help to people who qualify, and New Orleans tenants have a right to a lawyer in eviction court [S22].`,
  h:'Southeast Louisiana Legal Services, (504) 529-1000 ext. 223, for tenant legal help. City of New Orleans Resources for Renters: nola.gov/next/healthy-homes/topics/resources-for-renters.' },
{ id:'scope', refuse:true, q:'Does this work outside New Orleans?',
  k:['jefferson','metairie','kenner','st. tammany','baton rouge','other parish','outside new orleans','slidell','st bernard'],
  a:`No. This tool only covers **Orleans Parish** (New Orleans). It isn't set up for other parishes. Other parishes have their own assessors, rates, and deadlines. In other parishes, for example, bills usually go out at year end [S3]. The general rules are statewide, though: every parish assesses land and homes at 10% of market value and commercial buildings at 15% [S21], and homestead works the same way.`,
  h:"Your parish assessor's office." },
{ id:'inspect', q:'Will the Assessor come inspect my house?',
  k:['inspect','inspection','come to my house','visit my home','come inside'],
  a:`I don't know. My sources don't say whether the Assessor inspects homes in person. They do say values are set at fair market value using comparable sales, replacement cost, operating costs, and rent [S1].`,
  h:'Orleans Parish Assessor, (504) 754-8811, can tell you how they review your property.' },
{ id:'double', q:'I live in one side of my double. Do I get homestead?',
  k:['double','duplex','one side','other side','two units','half of','multi-unit'],
  a:`I don't know exactly how the Assessor splits homestead on a double, and my sources don't cover it. Here's what they do say:
- Homestead covers the home you own and live in as your primary residence, one per person [S2].
- It's applied for at the Assessor's office, and all owners who live there must attend [S15].`,
  h:'Orleans Parish Assessor, (504) 754-8811, can tell you how they handle doubles.' }
];

/* Pick the best written answer for a question. Returns {entry, score} or null. */
window.KYB_matchAnswer = function(q){
  const t = ' ' + String(q||'').toLowerCase().replace(/[^a-z0-9$%' ]+/g,' ').replace(/\s+/g,' ') + ' ';
  let best = null;
  for (const e of window.KYB_ANSWERS){
    let s = 0;
    for (const k of e.k){ if (t.includes(k.length<=3 ? ' '+k+' ' : k)) s += k.split(' ').length + (k.length>8?1:0); }
    if (t.includes(e.q.toLowerCase().replace(/[^a-z0-9 ]/g,'').slice(0,30))) s += 6;
    if (!best || s > best.score) best = { entry:e, score:s };
  }
  return best && best.score > 0 ? best : null;
};
