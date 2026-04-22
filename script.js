// ============================================================
// PHASE 3 JS — KQ Solicitors Invitation Letter Builder
// Dependencies: jsPDF (CDN), html2pdf.js (CDN)
// 6 Steps | Full ties/history/travel paragraphs | Checklist | Share
// v2 — fixes: nationality→country, status sentence, purpose gerund,
//      name capitalisation, repeated relationship sentence
// ============================================================

console.log('KQ Builder initialized');

document.addEventListener('DOMContentLoaded', () => {

// ── CDN SCRIPTS ──
const loadScript = (src) => new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.src = src;
  s.onload = resolve;
  s.onerror = reject;
  document.head.appendChild(s);
});

Promise.all([
  loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'),
  loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js')
]).catch(() => console.warn('PDF libraries failed to load — PDF download will be unavailable.'));

// ============================================================
// STATE
// ============================================================

const STORAGE_KEY = 'kq_builder_draft_v3';
let currentStep = 1;
const TOTAL_STEPS = 6;
let watermarkRemoved = false;
let hasDownloaded = false;

const FIELDS = {
  sponsorName:        '',
  sponsorAddress:     '',
  sponsorPhone:       '',
  sponsorEmail:         '',
sponsorOccupation:    '',
sponsorAnnualIncome:  '',
  sponsorStatus:      '',
  sponsorVisaExpiry:  '',
  visitorName:        '',
  visitorNationality: '',
  visitorHomeAddress: '',
  relationship:       '',
  visitorDOB:         '',
  visitorPassport:    '',
  familyTiesHome:     [],
  familyTiesDetails:  '',
  visitorEmployment:  '',
  visitorJob:         '',
  visitorEmployer:    '',
  visitorOwnsAssets:  '',
  visitorAssets:      '',
  ukVisitHistoryYN:   '',
  ukVisitHistory:     '',
  otherTravelYN:      '',
  travelHistory:      '',
  refusalYN:          '',
  refusalHistory:     '',
  purpose:            '',
  weddingDate:        '',
  hospitalName:       '',
  universityName:     '',
  ceremonyDate:       '',
  businessName:       '',
  businessPurpose:    '',
  arrivalDate:        '',
  departureDate:      '',
  accommodation:      '',
  propertyType:       '',
  hotelDetails:       '',
  financialSupport:   '',
  sponsorIncome:      '',
  visitorFunds:       '',
  letterDate:         '',
};

let formData = { ...FIELDS, familyTiesHome: [] };

// ============================================================
// DOM REFERENCES
// ============================================================

const steps            = document.querySelectorAll('.builder__step');
const progressSteps    = document.querySelectorAll('.builder__progress-step');
const progressConns    = document.querySelectorAll('.builder__progress-connector');
const backBtn          = document.getElementById('backBtn');
const nextBtn          = document.getElementById('nextBtn');
const resetBtn         = document.getElementById('resetBtn');
const unlockBtn        = document.getElementById('unlockBtn');
const unlockPanel      = document.getElementById('unlockPanel');
const previewBody      = document.getElementById('previewBody');
const previewWatermark = document.getElementById('previewWatermark');
const actionsLocked    = document.getElementById('actionsLocked');
const actionsUnlocked  = document.getElementById('actionsUnlocked');
const copyTextBtn      = document.getElementById('copyTextBtn');
const downloadWordBtn  = document.getElementById('downloadWordBtn');
const downloadPdfBtn   = document.getElementById('downloadPdfBtn');
const autosaveNotice   = document.getElementById('autosaveNotice');
const previewToggle    = document.getElementById('previewToggle');
const previewPane      = document.getElementById('previewPane');
const evidenceChecklist= document.getElementById('evidenceChecklist');
const checklistItems   = document.getElementById('checklistItems');
const shareCard        = document.getElementById('shareCard');
const shareReddit      = document.getElementById('shareReddit');
const shareWhatsapp    = document.getElementById('shareWhatsapp');
const shareLink        = document.getElementById('shareLink');

// ============================================================
// FIX 1 — NATIONALITY TO COUNTRY MAPPING
// ============================================================

function nationalityToCountry(nationality) {
  if (!nationality) return 'their home country';
  const map = {
    'afghan':        'Afghanistan',
    'albanian':      'Albania',
    'algerian':      'Algeria',
    'american':      'the United States',
    'australian':    'Australia',
    'bangladeshi':   'Bangladesh',
    'belarusian':    'Belarus',
    'belgian':       'Belgium',
    'brazilian':     'Brazil',
    'british':       'the United Kingdom',
    'bulgarian':     'Bulgaria',
    'cambodian':     'Cambodia',
    'cameroonian':   'Cameroon',
    'canadian':      'Canada',
    'chinese':       'China',
    'colombian':     'Colombia',
    'congolese':     'the Democratic Republic of Congo',
    'croatian':      'Croatia',
    'cuban':         'Cuba',
    'czech':         'the Czech Republic',
    'danish':        'Denmark',
    'dutch':         'the Netherlands',
    'egyptian':      'Egypt',
    'eritrean':      'Eritrea',
    'ethiopian':     'Ethiopia',
    'filipino':      'the Philippines',
    'french':        'France',
    'gambian':       'the Gambia',
    'german':        'Germany',
    'ghanaian':      'Ghana',
    'greek':         'Greece',
    'guatemalan':    'Guatemala',
    'guinean':       'Guinea',
    'haitian':       'Haiti',
    'honduran':      'Honduras',
    'hungarian':     'Hungary',
    'indian':        'India',
    'indonesian':    'Indonesia',
    'iranian':       'Iran',
    'iraqi':         'Iraq',
    'irish':         'Ireland',
    'israeli':       'Israel',
    'italian':       'Italy',
    'ivorian':       'Côte d\'Ivoire',
    'jamaican':      'Jamaica',
    'japanese':      'Japan',
    'jordanian':     'Jordan',
    'kazakh':        'Kazakhstan',
    'kenyan':        'Kenya',
    'korean':        'South Korea',
    'kosovan':       'Kosovo',
    'kuwaiti':       'Kuwait',
    'kyrgyz':        'Kyrgyzstan',
    'latvian':       'Latvia',
    'lebanese':      'Lebanon',
    'liberian':      'Liberia',
    'libyan':        'Libya',
    'lithuanian':    'Lithuania',
    'macedonian':    'North Macedonia',
    'malawian':      'Malawi',
    'malaysian':     'Malaysia',
    'malian':        'Mali',
    'maltese':       'Malta',
    'mauritanian':   'Mauritania',
    'mexican':       'Mexico',
    'moldovan':      'Moldova',
    'mongolian':     'Mongolia',
    'moroccan':      'Morocco',
    'mozambican':    'Mozambique',
    'myanmar':       'Myanmar',
    'namibian':      'Namibia',
    'nepalese':      'Nepal',
    'nepali':        'Nepal',
    'nicaraguan':    'Nicaragua',
    'nigerian':      'Nigeria',
    'nigerien':      'Niger',
    'norwegian':     'Norway',
    'omani':         'Oman',
    'pakistani':     'Pakistan',
    'palestinian':   'Palestine',
    'peruvian':      'Peru',
    'polish':        'Poland',
    'portuguese':    'Portugal',
    'qatari':        'Qatar',
    'romanian':      'Romania',
    'russian':       'Russia',
    'rwandan':       'Rwanda',
    'saudi':         'Saudi Arabia',
    'saudi arabian': 'Saudi Arabia',
    'senegalese':    'Senegal',
    'serbian':       'Serbia',
    'sierra leonean':'Sierra Leone',
    'singaporean':   'Singapore',
    'slovak':        'Slovakia',
    'slovenian':     'Slovenia',
    'somali':        'Somalia',
    'south african': 'South Africa',
    'south sudanese':'South Sudan',
    'spanish':       'Spain',
    'sri lankan':    'Sri Lanka',
    'sudanese':      'Sudan',
    'swedish':       'Sweden',
    'swiss':         'Switzerland',
    'syrian':        'Syria',
    'taiwanese':     'Taiwan',
    'tajik':         'Tajikistan',
    'tanzanian':     'Tanzania',
    'thai':          'Thailand',
    'togolese':      'Togo',
    'tunisian':      'Tunisia',
    'turkish':       'Turkey',
    'turkmen':       'Turkmenistan',
    'ugandan':       'Uganda',
    'ukrainian':     'Ukraine',
    'emirati':       'the United Arab Emirates',
    'uzbek':         'Uzbekistan',
    'venezuelan':    'Venezuela',
    'vietnamese':    'Vietnam',
    'yemeni':        'Yemen',
    'zambian':       'Zambia',
    'zimbabwean':    'Zimbabwe',
  };
  const key = nationality.toLowerCase().trim();
  return map[key] || nationality;
}

// ============================================================
// FIX 4 — NAME CAPITALISATION
// ============================================================

function capitaliseName(str) {
  if (!str) return str;
  return str
    .trim()
    .replace(/\b\w/g, c => c.toUpperCase());
}

// ============================================================
// LETTER TEMPLATE
// ============================================================

const LETTER_TEMPLATE = `
<p class="preview__declaration-heading">LETTER OF INVITATION</p>

<p class="preview__date-block">{{LETTER_DATE}}</p>

<p class="preview__address-block">
  <span style="font-size:13pt;font-weight:700;color:#1a1a1a;">{{SPONSOR_NAME}}</span> <em style="font-weight:400;font-size:9pt;color:#6b6b6b;">(Sponsor)</em><br />
  {{SPONSOR_ADDRESS_FORMATTED}}<br />
  {{SPONSOR_PHONE}}
</p>

<p class="preview__address-block">
  <strong>To:</strong> The Entry Clearance Officer<br />
  UK Visas and Immigration
</p>

<p class="preview__re-line">
  Re: Invitation Letter &mdash; {{VISITOR_NAME}}, {{VISITOR_NATIONALITY}} National &mdash; {{PURPOSE}} to the United Kingdom
</p>

<p class="preview__salutation">Dear Entry Clearance Officer,</p>

<p>
  I, {{SPONSOR_NAME}}, am writing to formally invite {{VISITOR_NAME}}, who is my {{RELATIONSHIP_TEXT}},
  to visit me in the United Kingdom for the purpose of {{PURPOSE_GERUND}}.
</p>

<p>
  I am {{SPONSOR_STATUS_SENTENCE}} and I reside at {{SPONSOR_ADDRESS}}.{{SPONSOR_VISA_LINE}}{{SPONSOR_OCCUPATION_LINE}}
</p>

<p>
  I wish to confirm that {{VISITOR_NAME}} is my {{RELATIONSHIP_TEXT}}. {{RELATIONSHIP_DETAIL}}
</p>

<div class="preview__applicant-box">
  <p class="preview__applicant-title">APPLICANT'S DETAILS</p>
  <p><strong>Full Name:</strong> {{VISITOR_NAME}}</p>
  <p><strong>Date of Birth:</strong> {{VISITOR_DOB}}</p>
  <p><strong>Nationality:</strong> {{VISITOR_NATIONALITY}}</p>
  <p><strong>Passport Number:</strong> {{VISITOR_PASSPORT}}</p>
  <p><strong>Proposed UK Address:</strong> {{SPONSOR_ADDRESS}}</p>
</div>

<p>
  The primary purpose of {{VISITOR_NAME}}'s visit is {{PURPOSE_GERUND}}.{{PURPOSE_CONDITIONAL}}
</p>

<p>
  {{VISITOR_NAME}} proposes to arrive in the United Kingdom on {{ARRIVAL_DATE}} and depart on
  {{DEPARTURE_DATE}},making this a {{DURATION_TEXT}} visit.
</p>

<p>{{ACCOMMODATION_PARAGRAPH}}</p>

<p>{{FINANCIAL_PARAGRAPH}}</p>

{{HOME_TIES_PARAGRAPH}}

{{TRAVEL_HISTORY_PARAGRAPH}}

{{REFUSAL_PARAGRAPH}}

<p>
  {{VISITOR_NAME}} genuinely intends to return to {{VISITOR_COUNTRY}} on or before
  {{DEPARTURE_DATE}}.{{RETURN_INTENT_DETAIL}} {{VISITOR_NAME}} understands and accepts the requirement to depart the United Kingdom on or before {{DEPARTURE_DATE}} and has confirmed their intention to do so.
</p>

<p>
  I respectfully request that you grant {{VISITOR_NAME}} a Standard Visitor Visa for the stated
  period. Please do not hesitate to contact me should you require any further information.
</p>

<p class="preview__sign-off">Yours faithfully,</p>

<p>
<span class="preview__signature-name">{{SPONSOR_NAME}}</span><br />
  Tel: {{SPONSOR_PHONE}}<br />
  Email: {{SPONSOR_EMAIL}}<br />
  {{SPONSOR_ADDRESS}}
</p>
`;

// ============================================================
// TEMPLATE ENGINE
// ============================================================

function buildLetter() {
  const d = formData;

  if (!d.sponsorName && !d.visitorName) {
    previewBody.innerHTML = '<p class="preview__placeholder">Complete the form on the left to generate your letter.</p>';
    return;
  }

  let letter = LETTER_TEMPLATE;

  // ── FIX 4: Capitalise names ──
  const sponsorName = capitaliseName(d.sponsorName) || '[Your Name]';
  const visitorName = capitaliseName(d.visitorName) || '[Visitor Name]';

 const letterDateFormatted = formatDate(d.letterDate)    ? `<strong>${formatDate(d.letterDate)}</strong>`    : '[Letter Date]';
const arrivalFormatted    = formatDate(d.arrivalDate)   ? `<strong>${formatDate(d.arrivalDate)}</strong>`   : '[Arrival Date]';
const departureFormatted  = formatDate(d.departureDate) ? `<strong>${formatDate(d.departureDate)}</strong>` : '[Departure Date]';
const durationText        = calcDuration(d.arrivalDate, d.departureDate);

  // ── Address formatting ──
  const addressFormatted        = (capitaliseName(d.sponsorAddress)     || '[Your Address]').replace(/\n/g, '<br />');
  const visitorAddressFormatted = (d.visitorHomeAddress || '[Visitor Address]')
  .split(',')
  .map(part => capitaliseName(part.trim()))
  .filter(part => part.length > 0)
  .join('<br />');

  // ── FIX 2: Sponsor status full sentence ──
  const sponsorStatusMap = {
    'British citizen': 'a British citizen',
    'ILR':             'a holder of Indefinite Leave to Remain (ILR)',
    'Settled Status':  'a holder of Settled Status under the EU Settlement Scheme',
    'Valid visa':      'residing in the United Kingdom on a valid visa',
  };
  const sponsorStatusSentence = sponsorStatusMap[d.sponsorStatus] || d.sponsorStatus || '[Immigration Status]';
  const sponsorVisaLine = (d.sponsorStatus === 'Valid visa' && d.sponsorVisaExpiry)
    ? ` My leave to remain is valid until <strong>${formatDate(d.sponsorVisaExpiry)}</strong>.`
    : '';

  // ── Relationship ──
  const relationshipMap = {
    mother:  'mother',
    father:  'father',
    parent:  'parent',
    sibling: 'sibling',
    spouse:  'spouse',
    partner: 'partner',
    child:   'child',
    friend:  'close friend',
    uncle:   'uncle',
    aunt:    'aunt',
    nephew:  'nephew',
    niece:   'niece',
    cousin:  'cousin',
    other:   'relative',
  };
  const relationshipText   = relationshipMap[d.relationship] || d.relationship || '[Relationship]';
  const relationshipDetail = getRelationshipDetail(d.relationship, visitorName);

  // ── FIX 3: Purpose — separate gerund map ──
  const purposeGerundMap = {
    'Holiday':            'a holiday and leisure visit',
    'Family visit':       'a family visit',
    'Wedding':            'attending a wedding ceremony',
    'Graduation':         'attending a graduation ceremony',
    'Medical treatment':  'receiving medical treatment',
    'Business':           'conducting business meetings',
    'Attending ceremony': 'attending a family ceremony',
    'Other':              'a personal visit',
  };
  const purposeGerund      = purposeGerundMap[d.purpose] || d.purpose || '[Purpose]';
  const purposeConditional = getPurposeConditional(d);

  // ── FIX 1: Country name ──
  const mappedCountry  = nationalityToCountry(d.visitorNationality);
  const visitorCountry = mappedCountry;

  // ── Paragraphs ──
  const accommodationParagraph = getAccommodationParagraph(d, sponsorName, visitorName);
  const financialParagraph     = getFinancialParagraph(d, sponsorName, visitorName);
  const homeTiesParagraph      = getHomeTiesParagraph(d, visitorName, mappedCountry);
  const travelHistoryParagraph = getTravelHistoryParagraph(d, visitorName);
  const refusalParagraph       = getRefusalParagraph(d, visitorName);
  const returnIntentDetail     = getReturnIntentDetail(d, mappedCountry);

  // ── Replace all placeholders ──
  letter = letter
    .replace(/{{LETTER_DATE}}/g,                   letterDateFormatted)
    .replace(/{{SPONSOR_NAME}}/g,                  sponsorName)
    .replace(/{{SPONSOR_ADDRESS_FORMATTED}}/g,     addressFormatted)
    .replace(/{{SPONSOR_ADDRESS}}/g,               capitaliseName(d.sponsorAddress) || '[Your Address]')
    .replace(/{{SPONSOR_PHONE}}/g,                 d.sponsorPhone          || '[Your Phone]')
    .replace(/{{SPONSOR_EMAIL}}/g,                 d.sponsorEmail          || '')
    .replace(/{{SPONSOR_OCCUPATION_LINE}}/g,       getSponsorOccupationLine(d))
    .replace(/{{SPONSOR_STATUS_SENTENCE}}/g,       sponsorStatusSentence)
    .replace(/{{SPONSOR_VISA_LINE}}/g,             sponsorVisaLine)
    .replace(/{{VISITOR_NAME}}/g,                  visitorName)
    .replace(/{{VISITOR_DOB}}/g,                   formatDate(d.visitorDOB)             || '[Date of Birth]')
    .replace(/{{VISITOR_NATIONALITY}}/g,           capitaliseName(d.visitorNationality) || '[Nationality]')
    .replace(/{{VISITOR_PASSPORT}}/g,              d.visitorPassport                    || '[Passport Number]')
    .replace(/{{VISITOR_HOME_ADDRESS_FORMATTED}}/g,visitorAddressFormatted)
    .replace(/{{VISITOR_COUNTRY}}/g,               visitorCountry)
    .replace(/{{RELATIONSHIP_TEXT}}/g,             relationshipText)
    .replace(/{{RELATIONSHIP_DETAIL}}/g,           relationshipDetail)
    .replace(/{{PURPOSE}}/g,                       d.purpose               || '[Purpose]')
    .replace(/{{PURPOSE_GERUND}}/g,                purposeGerund)
    .replace(/{{PURPOSE_CONDITIONAL}}/g,           purposeConditional)
    .replace(/{{ARRIVAL_DATE}}/g,                  arrivalFormatted)
    .replace(/{{DEPARTURE_DATE}}/g,                departureFormatted)
    .replace(/{{DURATION_TEXT}}/g,                 durationText)
    .replace(/{{ACCOMMODATION_PARAGRAPH}}/g,       accommodationParagraph)
    .replace(/{{FINANCIAL_PARAGRAPH}}/g,           financialParagraph)
    .replace(/{{HOME_TIES_PARAGRAPH}}/g,           homeTiesParagraph)
    .replace(/{{TRAVEL_HISTORY_PARAGRAPH}}/g,      travelHistoryParagraph)
    .replace(/{{REFUSAL_PARAGRAPH}}/g,             refusalParagraph)
    .replace(/{{RETURN_INTENT_DETAIL}}/g,          returnIntentDetail);

  previewBody.innerHTML = letter;
}

// ============================================================
// PARAGRAPH BUILDERS
// ============================================================

function getPurposeConditional(d) {
  switch (d.purpose) {
    case 'Wedding':
      return d.weddingDate
        ? ` The wedding ceremony is scheduled to take place on <strong>${formatDate(d.weddingDate)}</strong>.`
        : '';
    case 'Medical treatment':
      return d.hospitalName
        ? ` Medical treatment is planned at ${d.hospitalName}.`
        : '';
    case 'Graduation': {
      const parts = [];
      if (d.universityName) parts.push(`The graduation ceremony will be held at ${d.universityName}`);
      if (d.ceremonyDate)   parts.push(`on <strong>${formatDate(d.ceremonyDate)}</strong>`);
      return parts.length ? ` ${parts.join(' ')}.` : '';
    }
    case 'Business': {
      const parts = [];
      if (d.businessName)    parts.push(`The business visit involves meetings with ${d.businessName}`);
      if (d.businessPurpose) parts.push(`regarding ${d.businessPurpose}`);
      return parts.length ? ` ${parts.join(' ')}.` : '';
    }
    default:
      return '';
  }
}
function getSponsorOccupationLine(d) {
  if (!d.sponsorOccupation && !d.sponsorAnnualIncome) return '';
  const parts = [];
  if (d.sponsorOccupation)   parts.push(`I am currently employed as ${d.sponsorOccupation}`);
  if (d.sponsorAnnualIncome) {
    const income = `<strong>£${Number(d.sponsorAnnualIncome.replace(/[^0-9.]/g, '')).toLocaleString('en-GB')}</strong>`;
    parts.push(`with an annual income of ${income}`);
  }
  return parts.length ? ` ${parts.join(', ')}.` : '';
}

// ── FIX 5: Relationship detail — no repeated opening sentence ──
function getRelationshipDetail(relationship, visitorName) {
  const name = visitorName || 'the visitor';
  const details = {
    mother:  `This visit will allow us to spend important family time together in the United Kingdom.`,
    father:  `This visit will allow us to spend important family time together in the United Kingdom.`,
    parent:  `This visit will allow us to spend important family time together in the United Kingdom.`,
    sibling: `We have maintained close family contact and this visit is an important occasion for our family.`,
    spouse:  `${name} and I are legally married and this visit is to allow us to spend time together as a family unit.`,
    partner: `We are in a genuine and subsisting relationship and this visit is to allow us to spend time together.`,
    child:   `This visit will allow us to spend important family time together and maintain our close family bond.`,
    friend:  `We have maintained a genuine and longstanding friendship and this visit has been planned well in advance.`,
    uncle:   `We maintain a close family relationship and this visit has been arranged to allow us to spend time together.`,
    aunt:    `We maintain a close family relationship and this visit has been arranged to allow us to spend time together.`,
    nephew:  `We maintain a close family relationship and this visit has been arranged to allow us to spend time together.`,
    niece:   `We maintain a close family relationship and this visit has been arranged to allow us to spend time together.`,
    cousin:  `We maintain a close family relationship and this visit has been arranged to allow us to spend time together.`,
    other:   `We maintain a genuine family connection and this visit has been planned in advance.`,
  };
  return details[relationship] || '';
}

function getAccommodationParagraph(d, sponsorName, visitorName) {
  const name = visitorName || 'the visitor';
  switch (d.accommodation) {
    case 'Staying with me': {
      const propType = d.propertyType || 'property';
      return `During their stay in the United Kingdom, ${name} will reside with me at my ${propType} located at ${d.sponsorAddress || 'the above address'}. I confirm that adequate living space is available and that the visit will not cause overcrowding.`;
    }
    case 'Hotel': {
      const hotel = d.hotelDetails || '[Hotel Details]';
      return `During their stay in the United Kingdom, ${name} will be accommodated at ${hotel}. This arrangement has been confirmed in advance of the application.`;
    }
    case 'Rented accommodation':
      return `During their stay in the United Kingdom, ${name} will be accommodated in rented accommodation which has been arranged in advance.`;
    default:
      return `Suitable accommodation has been arranged for ${name} for the full duration of the visit.`;
  }
}

function getFinancialParagraph(d, sponsorName, visitorName) {
  const name   = visitorName  || 'the visitor';
  const sName  = sponsorName  || 'the sponsor';
  const rawIncome = d.sponsorIncome ? d.sponsorIncome.replace(/[^0-9.]/g, '') : '';
  const income = rawIncome
    ? `<strong>£${Number(rawIncome).toLocaleString('en-GB')}</strong>`
    : '[amount]';
  const visitorFundsLine = d.visitorFunds
    ? ` ${name} also has personal funds available: ${d.visitorFunds}.`
    : '';

  switch (d.financialSupport) {
    case 'I am':
      return `The costs associated with this visit will be met in full by myself. I, ${sName}, will cover all expenses including return flights, accommodation, daily living costs, and travel within the United Kingdom. I confirm that my financial contribution of ${income} towards this visit is sufficient to support myself, my dependants, and ${name} throughout this visit without recourse to public funds. Evidence of my financial position is enclosed with this letter.`;
    case 'Visitor is':
      return `${name} will bear all costs associated with this visit from their own personal funds and savings.${visitorFundsLine} I am providing accommodation only and am not acting as a financial sponsor for this visit. ${name}'s own financial evidence is included in their visa application.`;
    case 'We are sharing':
      return `The costs of this visit will be shared between myself and ${name}. I will cover accommodation and daily living costs during the visit. ${name} will cover their own international travel costs and personal spending from their own funds. I confirm that my annual income and savings of approximately ${income} are sufficient to meet my share of these costs without recourse to public funds.${visitorFundsLine} Evidence of my financial position is enclosed with this letter.`;
  default:
      return `The financial arrangements for this visit will be confirmed separately. ${name} has been advised of the requirement to demonstrate sufficient funds for the duration of the visit.`;
  }
}

function getHomeTiesParagraph(d, visitorName, country) {
  const name   = visitorName || 'the visitor';
  const nation = country     || 'their home country';
  const parts  = [];

  // Family ties
  const ties        = Array.isArray(d.familyTiesHome) ? d.familyTiesHome : [];
  const hasFamilyTies = ties.length > 0 && !ties.includes('none');

  if (hasFamilyTies && d.familyTiesDetails) {
    parts.push(
      `${name} has strong family ties in ${nation}. ${d.familyTiesDetails} ` +
      `These close family responsibilities provide compelling reasons for ${name} to return home following this visit.`
    );
  } else if (hasFamilyTies) {
    const tieLabels = {
      spouse:   'a spouse',
      children: 'children',
      parents:  'parents',
      siblings: 'siblings',
    };
    const tieList = ties.map(t => tieLabels[t] || t).join(', ');
    parts.push(
      `${name} has strong family ties in ${nation}, including ${tieList} who will remain there during this visit. ` +
      `These close family responsibilities provide compelling reasons for ${name} to return home following this visit.`
    );
  }

  // Employment
  const employed = ['Employed full-time', 'Employed part-time', 'Self-employed'].includes(d.visitorEmployment);
  if (employed && d.visitorJob && d.visitorEmployer) {
    parts.push(
      `${name} is currently ${d.visitorEmployment.toLowerCase()} as ${d.visitorJob} at ${d.visitorEmployer} in ${nation}. ` +
      `They are required to resume their professional duties upon returning home following this visit.`
    );
  } else if (employed && d.visitorJob) {
    parts.push(
      `${name} is currently ${d.visitorEmployment.toLowerCase()} as ${d.visitorJob} in ${nation} ` +
      `and is required to resume their professional duties upon returning home.`
    );
  } else if (d.visitorEmployment === 'Student') {
    parts.push(
      `${name} is currently enrolled as a student in ${nation} and is required to return to continue their studies following this visit.`
    );
  } else if (d.visitorEmployment === 'Retired') {
    parts.push(
      `${name} is retired and permanently based in ${nation}, where their life, family, and commitments are firmly established.`
    );
  }

  // Assets
  if (d.visitorOwnsAssets === 'yes' && d.visitorAssets) {
    parts.push(
      `${name} owns ${d.visitorAssets} in ${nation}, further demonstrating their rootedness and genuine intention to return home following this visit.`
    );
  }

  if (parts.length === 0) return '';
  return `<p>${parts.join(' ')}</p>`;
}

function getTravelHistoryParagraph(d, visitorName) {
  const name  = visitorName || 'the visitor';
  const parts = [];

  if (d.otherTravelYN === 'yes' && d.travelHistory) {
    parts.push(
      `${name} has a history of responsible international travel, including travel to ${d.travelHistory}. ` +
      `This demonstrates a consistent record of immigration compliance across multiple jurisdictions.`
    );
  }

  if (d.ukVisitHistoryYN === 'yes' && d.ukVisitHistory) {
    parts.push(
      `${name} has previously visited the United Kingdom (${d.ukVisitHistory}) ` +
      `and complied fully with all visa conditions on each occasion, departing within the permitted timeframe.`
    );
  }

  if (parts.length === 0) return '';
  return `<p>${parts.join(' ')}</p>`;
}

function getRefusalParagraph(d, visitorName) {
  if (d.refusalYN !== 'yes' || !d.refusalHistory) return '';
  const name = visitorName || 'the visitor';
  return `<p>I note that ${name} was previously refused a UK visa (${d.refusalHistory}). The circumstances have since changed materially and this application is supported by significantly stronger evidence addressing the points previously identified.</p>`;
}

function getReturnIntentDetail(d, country) {
  const nation = country || 'their home country';
  const parts  = [];
  const ties   = Array.isArray(d.familyTiesHome) ? d.familyTiesHome : [];
  const hasFamilyTies = ties.length > 0 && !ties.includes('none');

  if (hasFamilyTies) parts.push('family responsibilities');
  if (['Employed full-time', 'Employed part-time', 'Self-employed'].includes(d.visitorEmployment))
    parts.push('employment commitments');
  if (d.visitorEmployment === 'Student')
    parts.push('academic commitments');
  if (d.visitorOwnsAssets === 'yes')
    parts.push('property and assets');

  if (parts.length === 0) return '';
  return ` They have ${parts.join(', ')} awaiting their return in ${nation}, as detailed above.`;
}

// ============================================================
// DATE HELPERS
// ============================================================

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function calcDuration(arrival, departure) {
  if (!arrival || !departure) return '[duration]';
  const a = new Date(arrival   + 'T00:00:00');
  const b = new Date(departure + 'T00:00:00');
  if (isNaN(a) || isNaN(b) || b <= a) return '[duration]';
  const days = Math.round((b - a) / (1000 * 60 * 60 * 24));

  // Check if same day of month — exactly one or more calendar months
  if (a.getDate() === b.getDate()) {
    const months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    if (months === 1) return 'one month';
    if (months === 2) return 'two months';
    if (months === 3) return 'three months';
    if (months === 4) return 'four months';
    if (months === 5) return 'five months';
    if (months === 6) return 'six months';
    return `${months} months`;
  }

  // Otherwise use weeks and days
  const weeks = Math.floor(days / 7);
  const rem   = days % 7;
  if (days < 7)   return `${days} day${days !== 1 ? 's' : ''}`;
  if (rem  === 0) return `${weeks} week${weeks !== 1 ? 's' : ''}`;
  return `${weeks} week${weeks !== 1 ? 's' : ''} and ${rem} day${rem !== 1 ? 's' : ''}`;
}

// ============================================================
// AUTO-POPULATE LETTER DATE
// ============================================================

function setDefaultLetterDate() {
  const field = document.getElementById('letterDate');
  if (field && !field.value) {
    const today = new Date();
    field.value = today.toISOString().split('T')[0];
    formData.letterDate = field.value;
  }
}

// ============================================================
// CONDITIONAL FIELD VISIBILITY
// ============================================================

const conditionalRules = [
  ['sponsorStatus',    'Valid visa',          'field-sponsorVisaExpiry', 'sponsorVisaExpiry'],
  ['visitorEmployment','Employed full-time',   'field-visitorJob',        'visitorJob'],
  ['visitorEmployment','Employed part-time',   'field-visitorJob',        'visitorJob'],
  ['visitorEmployment','Self-employed',        'field-visitorJob',        'visitorJob'],
  ['visitorEmployment','Employed full-time',   'field-visitorEmployer',   'visitorEmployer'],
  ['visitorEmployment','Employed part-time',   'field-visitorEmployer',   'visitorEmployer'],
  ['visitorEmployment','Self-employed',        'field-visitorEmployer',   'visitorEmployer'],
  ['purpose',          'Wedding',             'field-weddingDate',       'weddingDate'],
  ['purpose',          'Medical treatment',   'field-hospitalName',      'hospitalName'],
  ['purpose',          'Graduation',          'field-universityName',    'universityName'],
  ['purpose',          'Graduation',          'field-ceremonyDate',      'ceremonyDate'],
  ['purpose',          'Business',            'field-businessName',      'businessName'],
  ['purpose',          'Business',            'field-businessPurpose',   'businessPurpose'],
  ['accommodation',    'Staying with me',     'field-propertyType',      'propertyType'],
  ['accommodation',    'Hotel',               'field-hotelDetails',      'hotelDetails'],
  ['financialSupport', 'I am',               'field-sponsorIncome',     'sponsorIncome'],
  ['financialSupport', 'We are sharing',      'field-sponsorIncome',     'sponsorIncome'],
  ['financialSupport', 'Visitor is',          'field-visitorFunds',      'visitorFunds'],
];

const radioConditionalRules = [
  ['visitorOwnsAssets', 'yes', 'field-visitorAssets'],
  ['ukVisitHistoryYN',  'yes', 'field-ukVisitHistory'],
  ['otherTravelYN',     'yes', 'field-travelHistory'],
  ['refusalYN',         'yes', 'field-refusalHistory'],
];

const checkboxConditionalRules = [
  ['familyTiesHome', 'field-familyTiesDetails'],
];

function updateConditionals() {
  document.querySelectorAll('.builder__conditional').forEach(el => {
    el.classList.remove('builder__conditional--visible');
  });

  conditionalRules.forEach(([triggerId, triggerVal, fieldId]) => {
    const trigger = document.getElementById(triggerId);
    const field   = document.getElementById(fieldId);
    if (!trigger || !field) return;
    if (trigger.value === triggerVal) {
      field.classList.add('builder__conditional--visible');
    }
  });

  radioConditionalRules.forEach(([radioName, radioVal, fieldId]) => {
    const checked = document.querySelector(`input[name="${radioName}"]:checked`);
    const field   = document.getElementById(fieldId);
    if (!field) return;
    if (checked && checked.value === radioVal) {
      field.classList.add('builder__conditional--visible');
    }
  });

  checkboxConditionalRules.forEach(([checkName, fieldId]) => {
    const checked = document.querySelectorAll(`input[name="${checkName}"]:checked`);
    const field   = document.getElementById(fieldId);
    if (!field) return;
    const hasReal = Array.from(checked).some(cb => cb.value !== 'none');
    if (hasReal) field.classList.add('builder__conditional--visible');
  });
}

// ============================================================
// VALIDATION
// ============================================================

const stepValidation = {
  1: ['sponsorName', 'sponsorAddress', 'sponsorPhone', 'sponsorEmail', 'sponsorStatus'],
  2: ['visitorName', 'visitorNationality', 'relationship', 'visitorDOB', 'visitorPassport'],
  3: ['visitorEmployment'],
  4: [],
  5: ['purpose', 'arrivalDate', 'departureDate'],
  6: ['accommodation', 'financialSupport', 'letterDate'],
};

const conditionalRequired = {
  sponsorVisaExpiry: 'field-sponsorVisaExpiry',
  visitorJob:        'field-visitorJob',
  visitorEmployer:   'field-visitorEmployer',
  weddingDate:       'field-weddingDate',
  hospitalName:      'field-hospitalName',
  universityName:    'field-universityName',
  businessName:      'field-businessName',
  propertyType:      'field-propertyType',
  hotelDetails:      'field-hotelDetails',
  sponsorIncome:     'field-sponsorIncome',
};

function validateStep(step) {
  let valid = true;
  const currentStepEl = steps[step - 1];

  currentStepEl.querySelectorAll('.builder__input').forEach(input => clearError(input));

  (stepValidation[step] || []).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    if (!input.value.trim()) {
      showError(input, 'This field is required.');
      valid = false;
    }
  });

  Object.entries(conditionalRequired).forEach(([inputId, fieldId]) => {
    const field = document.getElementById(fieldId);
    const input = document.getElementById(inputId);
    if (!field || !input) return;
    if (!currentStepEl.contains(field)) return;
    if (field.classList.contains('builder__conditional--visible') && !input.value.trim()) {
      showError(input, 'This field is required.');
      valid = false;
    }
  });

  if (step === 5) {
    const arrival   = document.getElementById('arrivalDate');
    const departure = document.getElementById('departureDate');
    if (arrival && departure && arrival.value && departure.value) {
      const a    = new Date(arrival.value   + 'T00:00:00');
      const b    = new Date(departure.value + 'T00:00:00');
      const days = Math.round((b - a) / (1000 * 60 * 60 * 24));
      if (b <= a) {
        showError(departure, 'Departure date must be after arrival date.');
        valid = false;
      } else if (days > 183) {
        showError(departure, 'Proposed stay exceeds the 6-month maximum permitted under a Standard Visitor Visa.');
        valid = false;
      }
    }
  }

  return valid;
}

function showError(input, message) {
  input.classList.add('builder__input--error');
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) errorEl.textContent = message;
}

function clearError(input) {
  input.classList.remove('builder__input--error');
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) errorEl.textContent = '';
}

// ============================================================
// STEP NAVIGATION
// ============================================================

function goToStep(newStep) {
  steps[currentStep - 1].classList.remove('builder__step--active');

  progressSteps.forEach((el, i) => {
    el.classList.remove('builder__progress-step--active', 'builder__progress-step--complete');
    if (i + 1 < newStep)   el.classList.add('builder__progress-step--complete');
    if (i + 1 === newStep) el.classList.add('builder__progress-step--active');
  });

  progressConns.forEach((el, i) => {
    el.classList.toggle('builder__progress-connector--complete', i < newStep - 1);
  });

  currentStep = newStep;
  steps[currentStep - 1].classList.add('builder__step--active');
  backBtn.disabled = currentStep === 1;

  if (currentStep === TOTAL_STEPS) {
    nextBtn.style.display = 'none';
  } else {
    nextBtn.style.display = '';
    nextBtn.textContent   = 'Next →';
  }

  document.getElementById('builderLeft').scrollTo({ top: 0, behavior: 'smooth' });
  document.querySelector('.builder__progress').setAttribute('aria-valuenow', currentStep);
}

// ============================================================
// FORM DATA SYNC
// ============================================================

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const debouncedUpdate = debounce(() => {
  buildLetter();
  saveToStorage();
}, 300);

function syncField(e) {
  const { name, value, type, checked } = e.target;

  if (type === 'checkbox') {
    if (!Array.isArray(formData[name])) formData[name] = [];
    if (checked) {
      if (value === 'none') {
        formData[name] = ['none'];
        document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
          if (cb.value !== 'none') cb.checked = false;
        });
      } else {
        const noneCb = document.querySelector(`input[name="${name}"][value="none"]`);
        if (noneCb) noneCb.checked = false;
        formData[name] = formData[name].filter(v => v !== 'none');
        if (!formData[name].includes(value)) formData[name].push(value);
      }
    } else {
      formData[name] = formData[name].filter(v => v !== value);
    }
  } else if (type === 'radio') {
    formData[name] = value;
  } else {
    if (name in formData) formData[name] = value;
  }

  clearError(e.target);
  updateConditionals();
  debouncedUpdate();
}

// ============================================================
// LOCAL STORAGE — AUTO-SAVE
// ============================================================

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    showAutosave();
  } catch (e) { /* silent fail */ }
}

function loadFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const parsed = JSON.parse(saved);

    Object.keys(FIELDS).forEach(key => {
      if (parsed[key] === undefined) return;
      formData[key] = parsed[key];

      if (key === 'familyTiesHome') {
        const vals = Array.isArray(parsed[key]) ? parsed[key] : [];
        vals.forEach(v => {
          const cb = document.querySelector(`input[name="familyTiesHome"][value="${v}"]`);
          if (cb) cb.checked = true;
        });
        return;
      }

      const radioFields = ['visitorOwnsAssets','ukVisitHistoryYN','otherTravelYN','refusalYN'];
      if (radioFields.includes(key) && parsed[key]) {
        const radio = document.querySelector(`input[name="${key}"][value="${parsed[key]}"]`);
        if (radio) radio.checked = true;
        return;
      }

      const input = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
      if (input && input.type !== 'radio' && input.type !== 'checkbox') {
        input.value = parsed[key];
      }
    });

    updateConditionals();
    buildLetter();
  } catch (e) { /* silent fail */ }
}

let autosaveTimer;
function showAutosave() {
  autosaveNotice.textContent = 'Draft saved';
  autosaveNotice.classList.add('builder__autosave-notice--visible');
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    autosaveNotice.classList.remove('builder__autosave-notice--visible');
  }, 2500);
}

// ============================================================
// WATERMARK + UNLOCK
// ============================================================

function removeWatermark() {
  watermarkRemoved = true;
  previewWatermark.classList.add('preview__watermark--hidden');
  actionsLocked.hidden   = true;
  actionsUnlocked.hidden = false;
  if (unlockPanel) unlockPanel.hidden = true;
}

// ============================================================
// EVIDENCE CHECKLIST
// ============================================================

function buildChecklist() {
  if (!checklistItems) return;
  checklistItems.innerHTML = '';

  const d = formData;

  // ── HELPER to create a section heading ──
  function createHeading(title) {
    const heading = document.createElement('li');
    heading.className = 'checklist__section-heading';
    heading.textContent = title;
    checklistItems.appendChild(heading);
  }

  // ── HELPER to create a checklist item ──
  function createItem(text) {
    const li = document.createElement('li');
    let tierClass = '';
    if (text.startsWith('🔴'))      tierClass = 'checklist__item--mandatory';
    else if (text.startsWith('⚠️')) tierClass = 'checklist__item--essential';
    else if (text.startsWith('⭐')) tierClass = 'checklist__item--recommended';
    li.className = `checklist__item ${tierClass}`;
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.addEventListener('change', () => {
      li.classList.toggle('checklist__item--checked', cb.checked);
    });
    li.appendChild(cb);
    li.appendChild(document.createTextNode(' ' + text));
    checklistItems.appendChild(li);
  }

  // ════════════════════════════════
  // APPLICANT DOCUMENTS
  // ════════════════════════════════
  createHeading('📋 Applicant Documents');

  createItem("🔴 MANDATORY — Valid passport with at least one blank page for visa vignette");
  createItem("⚠️ ESSENTIAL — Passport copy (bio data page and all pages with stamps)");
  createItem("⚠️ ESSENTIAL — Bank statements (last 3–6 months) proving sufficient funds");

  const employed = ['Employed full-time','Employed part-time','Self-employed'].includes(d.visitorEmployment);
  if (employed && d.visitorEmployment !== 'Self-employed') {
    createItem("⚠️ ESSENTIAL — Employer letter on headed paper confirming role, salary, start date and approved leave");
    createItem("Payslips (last 3–6 months)");
  }
  if (d.visitorEmployment === 'Self-employed') {
    createItem("⚠️ ESSENTIAL — Business registration documents or recent invoices confirming ongoing self-employment");
  }
  if (d.visitorEmployment === 'Student') {
    createItem("Letter from education provider confirming enrolment and approved leave of absence");
  }
  if (d.visitorEmployment === 'Retired') {
    createItem("Pension statement or proof of retirement income");
  }
  if (d.visitorOwnsAssets === 'yes') {
    createItem("Property deed or land ownership documents confirming assets in home country");
  }
  if (d.ukVisitHistoryYN === 'yes') {
    createItem("Previous UK visa vignettes or passport entry/exit stamps");
  }
  if (d.purpose === 'Wedding') {
    createItem("Wedding appointment confirmation with registrar or reception booking confirmation");
  }
  if (d.purpose === 'Graduation') {
    createItem("Graduation ceremony invitation from the university");
  }
  if (d.purpose === 'Medical treatment') {
    createItem("⚠️ ESSENTIAL — Letter from UK doctor or consultant confirming condition, treatment location, estimated cost and duration");
  }

  const ties = Array.isArray(d.familyTiesHome) ? d.familyTiesHome : [];
  const hasFamilyTies = ties.length > 0 && !ties.includes('none');
  if (hasFamilyTies) {
    createItem("⭐ RECOMMENDED — Letter from family members remaining in home country confirming permanent residence and relationship to applicant");
  }

  // ════════════════════════════════
  // SPONSOR DOCUMENTS
  // ════════════════════════════════
  createHeading('📋 Sponsor Documents');

  createItem("⚠️ ESSENTIAL — Passport copy, BRP, or eVisa share code proving lawful UK residence");
  createItem("⚠️ ESSENTIAL — Proof of address — tenancy agreement or mortgage statement (NOT utility bills, council tax or personal photographs)");

  if (d.financialSupport === 'I am' || d.financialSupport === 'We are sharing') {
    createItem("⚠️ ESSENTIAL — Bank statements (last 1–3 months) showing sufficient funds");
    if (d.sponsorOccupation && d.sponsorOccupation.toLowerCase().includes('self')) {
      createItem("⚠️ ESSENTIAL — Business registration documents or recent invoices (last 3 months) confirming ongoing self-employment");
    } else {
      createItem("⚠️ ESSENTIAL — Payslips (last 1–3 months) or employer letter confirming salary, role and start date");
    }
  }

  if (d.accommodation === 'Staying with me') {
    createItem("⚠️ ESSENTIAL — Tenancy agreement or mortgage statement confirming address and available space for visitor");
  }

  const bloodRelationships = ['mother','father','parent','sibling','child','nephew','niece','cousin','uncle','aunt'];
  if (bloodRelationships.includes(d.relationship)) {
    createItem("⭐ RECOMMENDED — Proof of relationship (birth certificate or family registration document) confirming relationship between sponsor and applicant");
  }

  if (evidenceChecklist) evidenceChecklist.hidden = false;
}
// ============================================================
// SHARE BUTTONS
// ============================================================

function initShareButtons() {
  const toolUrl      = window.location.href;
  const redditTitle  = encodeURIComponent('Free UK Visa Invitation Letter Builder by KQ Solicitors — SRA regulated firm');
  const redditUrl    = encodeURIComponent(toolUrl);
  const waMessage    = encodeURIComponent(
    `I just used this free UK visa invitation letter tool from KQ Solicitors. It asks all the right questions about home ties and travel history: ${toolUrl}`
  );

  if (shareReddit) {
    shareReddit.addEventListener('click', () => {
      window.open(`https://www.reddit.com/submit?title=${redditTitle}&url=${redditUrl}`, '_blank', 'noopener');
    });
  }

  if (shareWhatsapp) {
    shareWhatsapp.addEventListener('click', () => {
      window.open(`https://wa.me/?text=${waMessage}`, '_blank', 'noopener');
    });
  }

  if (shareLink) {
    shareLink.addEventListener('click', () => {
      navigator.clipboard.writeText(toolUrl).then(() => {
        shareLink.textContent = 'Link Copied ✓';
        setTimeout(() => { shareLink.textContent = 'Copy Link'; }, 2500);
      }).catch(() => {
        shareLink.textContent = 'Copy failed';
      });
    });
  }

  if (shareCard) shareCard.hidden = false;
}

function showPostDownload() {
  if (hasDownloaded) return;
  hasDownloaded = true;
  buildChecklist();
  initShareButtons();
}

// ============================================================
// OUTPUT ACTIONS
// ============================================================

function getLetterAsPlainText() {
  const clone = document.createElement('div');
  clone.innerHTML = previewBody.innerHTML;
  clone.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
  let text = '';
  clone.querySelectorAll('p').forEach(p => {
    text += p.textContent.trim() + '\n\n';
  });
  return text.trim();
}

function copyAsText() {
  const text = getLetterAsPlainText();
  navigator.clipboard.writeText(text).then(() => {
    copyTextBtn.textContent = '✓ Copied';
    setTimeout(() => { copyTextBtn.textContent = '📋 Copy as Text'; }, 2500);
  }).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    copyTextBtn.textContent = '✓ Copied';
    setTimeout(() => { copyTextBtn.textContent = '📋 Copy as Text'; }, 2500);
  });
  showPostDownload();
}

function downloadAsWord() {
  const letterHtml  = previewBody.innerHTML;
  const sponsorName = capitaliseName(formData.sponsorName) || 'KQ-Letter';
  const filename    = `Invitation-Letter-${sponsorName.replace(/\s+/g, '-')}.doc`;

  const wordHtml = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8"/>
<meta name="ProgId" content="Word.Document"/>
<style>
  @page { size:A4; margin:2.5cm; }
  body { font-family:'Times New Roman',serif; font-size:12pt; line-height:1.75; color:#1a1a1a; }
  p { margin-bottom:11pt; }
  .preview__date-block { text-align:right; }
  .preview__re-line { font-weight:bold; }
  .preview__sign-off { margin-top:24pt; }
  .preview__signature-name { display:inline-block; margin-top:36pt; border-top:1px solid #999; padding-top:6pt; min-width:200pt; font-weight:bold; }
  .preview__address-block { margin-bottom:10pt; }
  hr { border:none; border-top:2px solid #1F3864; margin:0 0 16pt; }
  .footer-note { font-size:8pt; color:#999; text-align:center; border-top:1px solid #ddd; padding-top:8pt; margin-top:24pt; }
</style>
</head>
<body>
<table width="100%" style="margin-bottom:20pt;border-collapse:collapse;">
  <tr>
    <td style="vertical-align:top;">
      <strong style="font-size:14pt;color:#1F3864;">KQ Solicitors</strong><br/>
      <span style="font-size:8pt;color:#B8972E;text-transform:uppercase;letter-spacing:1px;">SRA Regulated</span>
    </td>
    <td align="right" style="font-size:9pt;color:#6b6b6b;vertical-align:top;">
      68&ndash;72 Stuart Street<br/>Luton LU1 2SW<br/>info@kqsolicitors.com
    </td>
  </tr>
</table>
<hr/>
${letterHtml}

</body>
</html>`;

  const blob = new Blob([wordHtml], { type: 'application/msword' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showPostDownload();
}

function downloadAsPdf() {
  const sponsorName = capitaliseName(formData.sponsorName) || 'KQ-Letter';
  const filename    = `Invitation-Letter-${sponsorName.replace(/\s+/g, '-')}.pdf`;
  const page        = document.getElementById('previewPage');
  const wm          = document.getElementById('previewWatermark');
  const wmWasHidden = wm.classList.contains('preview__watermark--hidden');
  wm.classList.add('preview__watermark--hidden');

 // Hide footer for PDF export
  const previewFooter = document.querySelector('.preview__footer');
if (previewFooter) previewFooter.style.visibility = 'hidden';

  if (typeof html2pdf !== 'undefined') {
    html2pdf()
      .set({
        margin:      [15, 15, 15, 15],
        filename:    filename,
        image:       { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF:       { unit: 'mm', format: 'a4', orientation: 'portrait' }
      })
      .from(page)
      .save()
     .then(() => {
        if (!wmWasHidden) wm.classList.remove('preview__watermark--hidden');
        if (previewFooter) previewFooter.style.visibility = 'visible';
        showPostDownload();
      });
  } else {
    if (!wmWasHidden) wm.classList.remove('preview__watermark--hidden');
    if (previewFooter) previewFooter.style.visibility = 'visible';
    window.print();
    showPostDownload();
  }
}

// ============================================================
// RESET
// ============================================================

function resetForm() {
  if (!confirm('Reset the form? All your answers will be cleared.')) return;

  formData = { ...FIELDS, familyTiesHome: [] };

  document.querySelectorAll('.builder__input').forEach(input => {
    input.value = '';
    clearError(input);
  });
  document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
  document.querySelectorAll('input[type="radio"]').forEach(rb => rb.checked = false);

  localStorage.removeItem(STORAGE_KEY);

  watermarkRemoved = false;
  hasDownloaded    = false;

  previewWatermark.classList.remove('preview__watermark--hidden');
  actionsLocked.hidden   = false;
  actionsUnlocked.hidden = true;
  if (unlockPanel)       unlockPanel.hidden = false;
  if (evidenceChecklist) evidenceChecklist.hidden = true;
  if (shareCard)         shareCard.hidden = true;

  updateConditionals();
  setDefaultLetterDate();
  buildLetter();
  goToStep(1);
}

// ============================================================
// MOBILE PREVIEW TOGGLE
// ============================================================

function togglePreview() {
  const isOpen = previewPane.classList.contains('builder__preview-pane--open');
  previewPane.classList.toggle('builder__preview-pane--open', !isOpen);
  previewToggle.setAttribute('aria-expanded', String(!isOpen));
  previewToggle.querySelector('.builder__preview-toggle-label').textContent =
    isOpen ? 'Show Letter Preview' : 'Hide Letter Preview';
  previewToggle.querySelector('.builder__preview-toggle-icon').textContent =
    isOpen ? '▼' : '▲';
}

// ============================================================
// EVENT LISTENERS
// ============================================================

document.querySelectorAll('.builder__input').forEach(input => {
  input.addEventListener('input',  syncField);
  input.addEventListener('change', syncField);
});

document.querySelectorAll('.builder__checkbox').forEach(cb => {
  cb.addEventListener('change', syncField);
});

document.querySelectorAll('.builder__toggle').forEach(rb => {
  rb.addEventListener('change', syncField);
});

backBtn.addEventListener('click', () => {
  if (currentStep > 1) goToStep(currentStep - 1);
});

nextBtn.addEventListener('click', () => {
  if (!validateStep(currentStep)) return;
  if (currentStep < TOTAL_STEPS) goToStep(currentStep + 1);
});

resetBtn.addEventListener('click', resetForm);
unlockBtn.addEventListener('click', () => {
  const emailField = document.getElementById('userEmail');
  if (!emailField || !emailField.value.trim() || !emailField.value.includes('@')) {
    emailField.style.border = '1.5px solid #dc2626';
    emailField.placeholder = 'Please enter your email to unlock your letter';
    emailField.focus();
    return;
  }
  emailField.style.border = '';
  removeWatermark();
});
copyTextBtn.addEventListener('click',     copyAsText);
downloadWordBtn.addEventListener('click', downloadAsWord);
downloadPdfBtn.addEventListener('click',  downloadAsPdf);
previewToggle.addEventListener('click',   togglePreview);

// ============================================================
// INITIALISE
// ============================================================

setDefaultLetterDate();
loadFromStorage();
updateConditionals();
buildLetter();
goToStep(1);

}); // END DOMContentLoaded