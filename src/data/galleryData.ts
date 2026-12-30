// Batch 1 (6 images)
export const HERO_IMAGE = '/src/assets/images/hero_kainchi_dham_1798618598876.jpg';
export const BABA_PORTRAIT = '/src/assets/images/baba_blanket_portrait_1798618598469.jpg';
export const HANUMAN_SHRINE = '/src/assets/images/temple_hanuman_shrine_1798618598798.jpg';
export const VRINDAVAN_IMAGE = '/src/assets/images/temple_vrindavan_dham_1798618600281.jpg';
export const RIVER_MORNING = '/src/assets/images/kainchi_river_morning_1798618600128.jpg';
export const DIYA_AARTI = '/src/assets/images/temple_diya_aarti_1798618601832.jpg';

// Batch 2 (6 Baba & Evening Aarti images)
export const BABA_COURTYARD = '/src/assets/images/baba_kainchi_courtyard_1798619071632.jpg';
export const BABA_SMILING = '/src/assets/images/baba_smiling_closeup_1798619072156.jpg';
export const BABA_MEDITATION = '/src/assets/images/baba_himalayan_meditation_1798619073254.jpg';
export const BABA_HANUMAN = '/src/assets/images/baba_hanuman_darshan_1798619072707.jpg';
export const BABA_PRASAD = '/src/assets/images/baba_prasad_blessing_1798619073845.jpg';
export const EVENING_AARTI = '/src/assets/images/kainchi_evening_aarti_1798619073445.jpg';

// Batch 3 (6 realistic documentary temple & Hanuman ji photos)
export const PHOTO_MAIN_GATE = '/src/assets/images/photo_kainchi_main_gate_1798619623428.jpg';
export const PHOTO_HANUMAN_GARHI = '/src/assets/images/photo_hanuman_garhi_hill_1798619621722.jpg';
export const PHOTO_HANUMAN_MURTI = '/src/assets/images/photo_hanuman_murti_real_1798619623932.jpg';
export const PHOTO_PRASAD_HALL = '/src/assets/images/photo_kainchi_prasad_hall_1798619622298.jpg';
export const PHOTO_VRINDAVAN_SAMADHI = '/src/assets/images/photo_vrindavan_samadhi_1798619622354.jpg';
export const PHOTO_HANUMAN_BELL = '/src/assets/images/photo_hanuman_sankat_mochan_1798619623126.jpg';

// Batch 4 (6 more realistic temple, bhandara & Hanuman ji photos)
export const PHOTO_MORNING_BRIDGE = '/src/assets/images/photo_kainchi_morning_queue_1798619666936.jpg';
export const PHOTO_HANUMAN_TILAK = '/src/assets/images/photo_hanuman_tilak_darshan_1798619667831.jpg';
export const PHOTO_BHANDARA = '/src/assets/images/photo_kainchi_bhandara_prasad_1798619669367.jpg';
export const PHOTO_HANUMAN_SETU = '/src/assets/images/photo_hanuman_setu_river_1798619668835.jpg';
export const PHOTO_RAMCHARITMANAS = '/src/assets/images/photo_kainchi_rudraksha_gita_1798619669988.jpg';
export const PHOTO_HIMALAYAN_DUSK = '/src/assets/images/photo_himalayan_temple_dusk_1798619668300.jpg';

export type GalleryCategory = 'सभी' | 'बाबा जी' | 'हनुमान मंदिर' | 'मंदिर दर्शन' | 'आपके फोटो';

export interface CuratedPhoto {
  id: string;
  title: string;
  location: string;
  category: Exclude<GalleryCategory, 'सभी' | 'आपके फोटो'>;
  subtitle: string;
  src: string;
  alt: string;
  aspect: 'portrait' | 'landscape';
}

export const CURATED_PHOTOS: CuratedPhoto[] = [
  // Featured Realistic Hanuman Mandir & Kainchi Dham Photos
  {
    id: 'real-hanuman-murti',
    title: 'श्री हनुमान जी — संगमरमर गर्भगृह दर्शन',
    location: 'हनुमान मंदिर, नैनीताल',
    category: 'हनुमान मंदिर',
    subtitle: 'ताज़े गेंदे व मोगरे की माला, चमकते पीतल के दीयों और घंटियों के बीच शांत श्री हनुमान दर्शन',
    src: PHOTO_HANUMAN_MURTI,
    alt: 'संगमरमर के मेहराब में गेंदे व मोगरे की माला से सजी श्री हनुमान जी की प्रतिमा',
    aspect: 'portrait',
  },
  {
    id: 'real-hanuman-tilak',
    title: 'संकट मोचन — सिंदूरी तिलक दर्शन',
    location: 'कैंची भाव हनुमान धाम',
    category: 'हनुमान मंदिर',
    subtitle: 'गदा, तुलसी दल और गेंदे की माला के साथ दीयों के प्रकाश में विराजे श्री बजरंगबली',
    src: PHOTO_HANUMAN_TILAK,
    alt: 'दीयों की रोशनी में तुलसी और गेंदे की माला से सजी सिंदूरी श्री हनुमान मूर्ति',
    aspect: 'portrait',
  },
  {
    id: 'real-hanuman-garhi',
    title: 'हनुमान गढ़ी — नैनीताल पहाड़ी मंदिर',
    location: 'नैनीताल, उत्तराखंड',
    category: 'हनुमान मंदिर',
    subtitle: 'ऊँची पहाड़ी पर सूर्योदय की लालिमा, झील का नज़ारा और लहराती केसरिया ध्वजाएँ',
    src: PHOTO_HANUMAN_GARHI,
    alt: 'सूर्योदय के समय पहाड़ी पर झील की ओर मुख किए हनुमान गढ़ी मंदिर',
    aspect: 'landscape',
  },
  {
    id: 'real-hanuman-setu',
    title: 'हनुमान सेतु — गोमती तट संध्या',
    location: 'लखनऊ, उत्तर प्रदेश',
    category: 'हनुमान मंदिर',
    subtitle: 'शांत नदी के जल में प्रतिबिंबित सफ़ेद मंदिर शिखर और केसरिया पताकाएँ',
    src: PHOTO_HANUMAN_SETU,
    alt: 'संध्या समय शांत नदी के किनारे प्रतिबिंबित हनुमान सेतु मंदिर',
    aspect: 'landscape',
  },
  {
    id: 'real-hanuman-bell',
    title: 'संकट मोचन घंटा एवं गर्भगृह आरती',
    location: 'प्राचीन हनुमान धाम',
    category: 'हनुमान मंदिर',
    subtitle: 'भारी पीतल के मंदिर घंटे के उस पार धूप-दीप के प्रकाश में विराजमान श्री बजरंगबली',
    src: PHOTO_HANUMAN_BELL,
    alt: 'पीतल के बड़े घंटे के पीछे दीयों से प्रकाशित श्री हनुमान मंदिर का गर्भगृह',
    aspect: 'portrait',
  },
  {
    id: 'real-morning-bridge',
    title: 'प्रातःकालीन आश्रम पुल व दर्शन पथ',
    location: 'कैंची घाटी, उत्तराखंड',
    category: 'मंदिर दर्शन',
    subtitle: 'गेंदे की माला से सजे नदी पुल पर सुबह के दर्शन के लिए जाते श्रद्धालु',
    src: PHOTO_MORNING_BRIDGE,
    alt: 'गेंदे की माला लगे पहाड़ी नदी पुल पर मंदिर की ओर जाते श्रद्धालु',
    aspect: 'landscape',
  },
  {
    id: 'real-bhandara',
    title: 'कैंची धाम भंडारा एवं अन्नदान सेवा',
    location: 'आश्रम प्रांगण',
    category: 'मंदिर दर्शन',
    subtitle: '“सबको भोजन कराओ” के पावन संकल्प से सजा पीतल के कलश व प्रसाद का प्रांगण',
    src: PHOTO_BHANDARA,
    alt: 'पीतल के बड़े बर्तनों और गेंदे की टोकरियों के साथ भंडारा सेवा स्थल',
    aspect: 'landscape',
  },
  {
    id: 'real-main-gate',
    title: 'हिमालयी आश्रम प्रवेश द्वार',
    location: 'उत्तराखंड घाटी',
    category: 'मंदिर दर्शन',
    subtitle: 'ताज़े गेंदे के फूलों की बंदनवार और हरे-भरे देवदार पर्वतों के बीच शांत आश्रम द्वार',
    src: PHOTO_MAIN_GATE,
    alt: 'उत्तराखंड के पहाड़ों के बीच गेंदे के फूलों से सजा शांत आश्रम का प्रवेश द्वार',
    aspect: 'landscape',
  },
  {
    id: 'real-prasad-hall',
    title: 'आश्रम बरामदा एवं पावन कंबल चारपाई',
    location: 'कैंची धाम भाव स्थल',
    category: 'बाबा जी',
    subtitle: 'पहाड़ों की सुबह की धूप में चारपाई, कंबल, पीतल के कलश और गेंदे के फूलों की शांत स्मृति',
    src: PHOTO_PRASAD_HALL,
    alt: 'धूप से भरे पहाड़ी आश्रम के बरामदे में कंबल रखी चारपाई और पीतल का कलश',
    aspect: 'landscape',
  },
  {
    id: 'real-vrindavan-samadhi',
    title: 'वृंदावन समाधि मंदिर प्रांगण',
    location: 'वृंदावन, उत्तर प्रदेश',
    category: 'मंदिर दर्शन',
    subtitle: 'संगमरमर के आँगन में फूलों की सजावट और प्रातःकालीन भक्ति का शांत वातावरण',
    src: PHOTO_VRINDAVAN_SAMADHI,
    alt: 'वृंदावन में फूलों की सजावट और घंटियों के साथ शांत संगमरमर समाधि मंदिर प्रांगण',
    aspect: 'landscape',
  },
  {
    id: 'real-ramcharitmanas',
    title: 'श्री रामचरितमानस एवं रुद्राक्ष माला',
    location: 'नित्य पाठ एवं साधना',
    category: 'बाबा जी',
    subtitle: 'प्रातःकालीन खिड़की की धूप में खुली पवित्र पोथी, तुलसी दल और जलता हुआ दीपक',
    src: PHOTO_RAMCHARITMANAS,
    alt: 'लकड़ी की चौकी पर खुली श्री रामचरितमानस पोथी, रुद्राक्ष माला और जलता हुआ दीपक',
    aspect: 'portrait',
  },
  {
    id: 'real-himalayan-dusk',
    title: 'कुमाऊँ पर्वत संध्या — शिखर मंदिर',
    location: 'नैनीताल पर्वत श्रृंखला',
    category: 'मंदिर दर्शन',
    subtitle: 'गोधूलि बेला में शांत पहाड़ी चोटी पर टिमटिमाता पावन हनुमान मंदिर',
    src: PHOTO_HIMALAYAN_DUSK,
    alt: 'गोधूलि समय कुमाऊँ की नीली पहाड़ियों पर प्रकाशित छोटा मंदिर',
    aspect: 'landscape',
  },
  // Baba ji Devotional Scenes
  {
    id: 'art-baba-courtyard',
    title: 'आश्रम आँगन में तख़्त पर दर्शन',
    location: 'कैंची धाम प्रांगण',
    category: 'बाबा जी',
    subtitle: 'गेंदे की माला और हिमालयी वादियों के बीच कंबल ओढ़े मुस्कुराते बाबा जी का पावन भाव चित्र',
    src: BABA_COURTYARD,
    alt: 'कैंची धाम आश्रम आँगन में चारपाई पर बैठे शांत मुस्कुराते संत',
    aspect: 'landscape',
  },
  {
    id: 'art-baba-smiling',
    title: 'करुणामय मुस्कान — मुख दर्शन',
    location: 'नीम करोली बाबा भाव चित्र',
    category: 'बाबा जी',
    subtitle: 'स्वर्णिम आभा और शांत नेत्रों के साथ महाराज जी की करुणा को समर्पित कला चित्र',
    src: BABA_SMILING,
    alt: 'कंबल ओढ़े मुस्कुराते संत का सजीव पारंपरिक भक्ति चित्र',
    aspect: 'portrait',
  },
  {
    id: 'art-baba-1',
    title: 'कंबल ओढ़े शांत ध्यान दर्शन',
    location: 'कैंची धाम भाव चित्र',
    category: 'बाबा जी',
    subtitle: 'प्रातःकालीन स्वर्णिम आभा में रुद्राक्ष माला लिए ध्यानस्थ कला चित्र',
    src: BABA_PORTRAIT,
    alt: 'कंबल ओढ़े संत के शांत भाव का पारंपरिक भक्ति चित्र',
    aspect: 'portrait',
  },
  {
    id: 'art-baba-hanuman',
    title: 'श्री हनुमान मंदिर में वंदना',
    location: 'हनुमान गढ़ी भाव दर्शन',
    category: 'हनुमान मंदिर',
    subtitle: 'जगमगाते दीपकों और श्री हनुमान जी की प्रतिमा के समक्ष करबद्ध प्रार्थना भाव',
    src: BABA_HANUMAN,
    alt: 'श्री हनुमान जी की मूर्ति के पास हाथ जोड़े खड़े संत का भक्ति चित्र',
    aspect: 'portrait',
  },
  {
    id: 'art-baba-meditation',
    title: 'हिमालयी संध्या एवं साधना',
    location: 'कुमाऊँ पर्वत घाटी',
    category: 'बाबा जी',
    subtitle: 'सूर्यास्त की लालिमा और शांत बहती नदी की ओर मुख किए ध्यानमग्न भाव चित्र',
    src: BABA_MEDITATION,
    alt: 'हिमालयी घाटी और नदी के सामने संध्या समय ध्यान में लीन संत',
    aspect: 'landscape',
  },
  {
    id: 'art-baba-prasad',
    title: 'अन्नदान एवं प्रसाद आशीर्वाद',
    location: 'कैंची धाम बगीचा भाव',
    category: 'बाबा जी',
    subtitle: 'फल, लड्डू, तुलसी और गेंदे की थाल के साथ “सबको भोजन कराओ” का मंगल संदेश',
    src: BABA_PRASAD,
    alt: 'पीतल की थाली में प्रसाद और फलों के साथ मुस्कुराते संत का चित्र',
    aspect: 'landscape',
  },
  // Additional Temple & Aarti Scenes
  {
    id: 'art-hanuman-1',
    title: 'संकट मोचन गर्भगृह आरती',
    location: 'हनुमान मंदिर दर्शन',
    category: 'हनुमान मंदिर',
    subtitle: 'दीपक की शांत लौ, गेंदे की माला और धूप की सुगंध में श्री हनुमान दर्शन',
    src: HANUMAN_SHRINE,
    alt: 'पीतल के दीयों और गेंदे के फूलों से सजा श्री हनुमान मंदिर गर्भगृह',
    aspect: 'landscape',
  },
  {
    id: 'art-kainchi-1',
    title: 'कैंची धाम — प्रातःकालीन दृश्य',
    location: 'नैनीताल, उत्तराखंड',
    category: 'मंदिर दर्शन',
    subtitle: 'देवदार की पहाड़ियों और शिप्रा नदी के तट पर सूर्योदय की पहली सुनहरी किरण',
    src: HERO_IMAGE,
    alt: 'हिमालयी घाटी में नदी के किनारे सुबह के सुनहरे प्रकाश में मंदिर परिसर',
    aspect: 'landscape',
  },
  {
    id: 'art-evening-aarti',
    title: 'संध्या महाआरती — दीपमालिका',
    location: 'नदी तट मंदिर परिसर',
    category: 'मंदिर दर्शन',
    subtitle: 'नीले संध्या आकाश के नीचे सीढ़ियों पर टिमटिमाते सैकड़ों मिट्टी के दीयों की आभा',
    src: EVENING_AARTI,
    alt: 'संध्या समय नदी किनारे सैकड़ों दीयों से जगमगाता पहाड़ी मंदिर परिसर',
    aspect: 'landscape',
  },
  {
    id: 'art-vrindavan-1',
    title: 'वृंदावन धाम आंगन',
    location: 'मथुरा, उत्तर प्रदेश',
    category: 'मंदिर दर्शन',
    subtitle: 'भोर की सुनहरी धूप में बलुआ पत्थर के स्तंभ और शांत मंदिर प्रांगण',
    src: VRINDAVAN_IMAGE,
    alt: 'भोर की धूप में वृंदावन के पारंपरिक बलुआ पत्थर मंदिर का शांत प्रांगण',
    aspect: 'landscape',
  },
  {
    id: 'art-river-1',
    title: 'शिप्रा नदी घाट — कुमाऊँ',
    location: 'कैंची घाटी, उत्तराखंड',
    category: 'मंदिर दर्शन',
    subtitle: 'शांत बहती पहाड़ी धारा और पत्थर की सीढ़ियों पर सुबह की आरती का सन्नाटा',
    src: RIVER_MORNING,
    alt: 'कुमाऊँ की पहाड़ियों में पत्थर की सीढ़ियों के पास शांत बहती नदी',
    aspect: 'landscape',
  },
  {
    id: 'art-diya-1',
    title: 'अखंड जप दीप एवं रुद्राक्ष माला',
    location: 'प्रार्थना एवं ध्यान भाव',
    category: 'हनुमान मंदिर',
    subtitle: 'तुलसी दल, गेंदे की पंखुड़ियों और रुद्राक्ष माला के साथ पावन दीप',
    src: DIYA_AARTI,
    alt: 'तुलसी पत्तियों और रुद्राक्ष माला के साथ जलता हुआ पीतल का दीपक',
    aspect: 'landscape',
  },
];

export const BABA_SLIDESHOW_PHOTOS = [
  CURATED_PHOTOS.find((p) => p.id === 'real-hanuman-murti')!,
  CURATED_PHOTOS.find((p) => p.id === 'art-baba-courtyard')!,
  CURATED_PHOTOS.find((p) => p.id === 'real-hanuman-garhi')!,
  CURATED_PHOTOS.find((p) => p.id === 'art-baba-smiling')!,
  CURATED_PHOTOS.find((p) => p.id === 'real-hanuman-setu')!,
  CURATED_PHOTOS.find((p) => p.id === 'real-vrindavan-samadhi')!,
];

export interface TempleDirectoryItem {
  id: string;
  name: string;
  region: string;
  state: string;
  significance: string;
  highlight: string;
}

export const TEMPLE_DIRECTORY: TempleDirectoryItem[] = [
  { id: 'tm-1', name: 'कैंची धाम आश्रम', region: 'नैनीताल', state: 'उत्तराखंड', significance: 'महाराज जी का प्रमुख आश्रम, १५ जून को विशाल भंडारा', highlight: 'शिप्रा नदी तट' },
  { id: 'tm-2', name: 'वृंदावन धाम', region: 'परिक्रमा मार्ग', state: 'उत्तर प्रदेश', significance: 'सन् १९७३ में महाराज जी का महासमाधि स्थल', highlight: 'अखंड राम नाम' },
  { id: 'tm-3', name: 'हनुमान गढ़ी मंदिर', region: 'नैनीताल', state: 'उत्तराखंड', significance: 'महाराज जी द्वारा स्थापित प्रसिद्ध पहाड़ी हनुमान धाम', highlight: 'सूर्यास्त दर्शन' },
  { id: 'tm-4', name: 'काकड़ीघाट आश्रम', region: 'अल्मोड़ा मार्ग', state: 'उत्तराखंड', significance: 'कोसी और शिप्रा के संगम पर प्राचीन तपस्थली', highlight: 'पीपल वृक्ष तले' },
  { id: 'tm-5', name: 'भूमियाधार मंदिर', region: 'नैनीताल', state: 'उत्तराखंड', significance: 'कैंची धाम से पूर्व महाराज जी का शांत निवास स्थल', highlight: 'भक्ति एवं सेवा' },
  { id: 'tm-6', name: 'नीब करौरी गाँव धाम', region: 'फ़र्रूख़ाबाद', state: 'उत्तर प्रदेश', significance: 'जहाँ बाबा जी के नाम का प्रारंभ हुआ वह पावन स्थल', highlight: 'हनुमान मंदिर' },
  { id: 'tm-7', name: 'हनुमान सेतु मंदिर', region: 'लखनऊ', state: 'उत्तर प्रदेश', significance: 'गोमती तट पर महाराज जी की प्रेरणा से निर्मित प्रसिद्ध धाम', highlight: 'मंगलवार भीड़' },
  { id: 'tm-8', name: 'ऋषिकेश आश्रम', region: 'वीराभद्र मार्ग', state: 'उत्तराखंड', significance: 'गंगा तट के निकट शांत ध्यान व सत्संग स्थल', highlight: 'संध्या आरती' },
  { id: 'tm-9', name: 'पनकी हनुमान मंदिर', region: 'कानपुर', state: 'उत्तर प्रदेश', significance: 'महाराज जी की यात्राओं से जुड़ा प्राचीन सिद्ध धाम', highlight: 'प्राचीन आस्था' },
  { id: 'tm-10', name: 'शिमला आश्रम (जाखू भाव)', region: 'शिमला', state: 'हिमाचल प्रदेश', significance: 'पर्वतीय क्षेत्र में भक्तों के लिए निर्मित ध्यान स्थल', highlight: 'देवदार वादी' },
  { id: 'tm-11', name: 'देहरादून आश्रम', region: 'देहरादून', state: 'उत्तराखंड', significance: 'सत्संग एवं हनुमान चालीसा पाठ का प्रमुख केंद्र', highlight: 'साप्ताहिक कीर्तन' },
  { id: 'tm-12', name: 'हल्द्वानी आश्रम', region: 'कुमाऊँ द्वार', state: 'उत्तराखंड', significance: 'कैंची धाम यात्रा से पूर्व भक्तों का विश्राम स्थल', highlight: 'अन्नदान सेवा' },
  { id: 'tm-13', name: 'वीरपुर आश्रम', region: 'उत्तर भारत', state: 'उत्तराखंड', significance: 'एकांत साधना और नाम जप के लिए शांत आश्रम', highlight: 'नित्य पाठ' },
  { id: 'tm-14', name: 'आगरा धाम', region: 'आगरा', state: 'उत्तर प्रदेश', significance: 'भक्तों द्वारा समर्पित भजन व सेवा स्थल', highlight: 'भक्ति संध्या' },
  { id: 'tm-15', name: 'प्रयागराज (इलाहाबाद) आश्रम', region: 'संगम क्षेत्र', state: 'उत्तर प्रदेश', significance: 'तीर्थ यात्रियों एवं संतों की सेवा से जुड़ा स्थल', highlight: 'त्रिवेणी पावनता' },
  { id: 'tm-16', name: 'दिल्ली आश्रम (महरौली)', region: 'दक्षिण दिल्ली', state: 'दिल्ली', significance: 'नियमित हनुमान चालीसा व भंडारे का शांत परिसर', highlight: 'रविवार सत्संग' },
  { id: 'tm-17', name: 'अयोध्या राम धाम स्मरण', region: 'अयोध्या', state: 'उत्तर प्रदेश', significance: 'प्रभु श्री राम की नगरी में बाबा जी के भक्तों का आश्रय', highlight: 'रामधुन' },
  { id: 'tm-18', name: 'उदयपुर हनुमान आश्रम', region: 'उदयपुर', state: 'राजस्थान', significance: 'अरावली पहाड़ियों के मध्य शांत कीर्तन स्थल', highlight: 'प्रातः दर्शन' },
  { id: 'tm-19', name: 'बेंगलुरु सत्संग केंद्र', region: 'बेंगलुरु', state: 'कर्नाटक', significance: 'दक्षिण भारत में कैंची धाम भाव का सक्रिय केंद्र', highlight: 'सामूहिक जप' },
  { id: 'tm-20', name: 'ताओस आश्रम (Taos Ashram)', region: 'न्यू मैक्सिको', state: 'अमेरिका', significance: 'विदेश में महाराज जी का सबसे प्रसिद्ध हनुमान मंदिर', highlight: 'वैश्विक भक्ति' },
];
