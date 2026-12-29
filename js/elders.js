// The people who look after the places of prayer: the Hazrath of each masjid, the Father of the church and the Poosari of each temple.
// Their names and words follow the language of the boards (Settings).
import { boardLang } from './boards.js?v=287';
const N = {
  rahman: ['Ismail Hazrath', 'இஸ்மாயில் ஹஜ்ரத்'], jaami: ['Abdul Kareem Hazrath', 'அப்துல் கரீம் ஹஜ்ரத்'], midMasjid: ['Yahya Hazrath', 'யஹ்யா ஹஜ்ரத்'], noorMasjid: ['Idris Hazrath', 'இத்ரீஸ் ஹஜ்ரத்'], masjidp: ['Haroon Hazrath', 'ஹாரூன் ஹஜ்ரத்'],
  church: ['Father Arul', 'ஃபாதர் அருள்'],
  temple1: ['Poosari Murugesan', 'பூசாரி முருகேசன்'], temple2: ['Poosari Shanmugam', 'பூசாரி சண்முகம்'], temple3: ['Poosari Velmurugan', 'பூசாரி வேல்முருகன்'], sakthiN: ['Poosari Palanisamy', 'பூசாரி பழனிசாமி'], kaliamman: ['Poosari Karuppaiah', 'பூசாரி கருப்பையா'], sriSakthi: ['Poosari Muthuraman', 'பூசாரி முத்துராமன்'],
};
const W = {
  masjid: { hi: ['Assalamu alaikum. Come, sit. How is everyone at home?', 'அஸ்ஸலாமு அலைக்கும். வாங்க, உட்காருங்க. வீட்டில் எல்லாரும் நலமா?'], pray: ['Please make du\'a for us', 'எங்களுக்காக துஆ செய்யுங்கள்'], doing: ['Making du\'a together', 'சேர்ந்து துஆ'], end: ['May your home always be full of peace. Ameen.', 'உங்கள் வீட்டில் எப்போதும் அமைதி நிறையட்டும். ஆமீன்.'],
    word: [['A kind word costs nothing, and it stays in the heart for years.', 'ஒரு நல்ல வார்த்தைக்கு செலவில்லை; அது பல வருடம் மனதில் இருக்கும்.'], ['Look after your neighbour first. Then your own food tastes better.', 'முதலில் அண்டை வீட்டாரை கவனியுங்கள்; பிறகு உங்கள் சாப்பாடும் ருசிக்கும்.'], ['Be patient with each other. Patience makes a small house big.', 'ஒருவருக்கொருவர் பொறுமையாக இருங்கள்; பொறுமை சின்ன வீட்டையும் பெரிதாக்கும்.']],
    about: ['The children learn here after Asr, and everybody is welcome to sit and read.', 'அஸருக்குப் பிறகு பிள்ளைகள் இங்கே ஓதுகிறார்கள். யார் வேண்டுமானாலும் வந்து அமர்ந்து படிக்கலாம்.'] },
  church: { hi: ['Welcome, my friends. It is good to see you.', 'வாருங்கள், நண்பர்களே. உங்களைப் பார்த்ததில் மகிழ்ச்சி.'], pray: ['Sit with us in silence', 'எங்களுடன் அமைதியாக அமருங்கள்'], doing: ['A quiet moment', 'அமைதியான நேரம்'], end: ['Go in peace, and come again.', 'சமாதானத்துடன் போய் வாருங்கள்.'],
    word: [['Forgive early. It is lighter to carry.', 'சீக்கிரம் மன்னியுங்கள்; மனசு லேசாகும்.'], ['Visit somebody who is alone today. Ten minutes are enough.', 'தனியாக இருக்கும் ஒருவரை இன்று பாருங்கள்; பத்து நிமிடம் போதும்.'], ['Thank each other for the small things.', 'சின்ன விஷயங்களுக்கும் ஒருவருக்கொருவர் நன்றி சொல்லுங்கள்.']],
    about: ['The bell and the benches are older than I am. The fishermen built this church together.', 'இந்த மணியும் பலகைகளும் என்னை விட வயசானவை. மீனவர்கள் சேர்ந்து கட்டிய தேவாலயம் இது.'] },
  temple: { hi: ['Vanakkam! Come, come. Have you eaten?', 'வணக்கம்! வாங்க, வாங்க. சாப்பிட்டீங்களா?'], pray: ['Stand quietly for a moment', 'சிறிது நேரம் அமைதியாக நிற்க'], doing: ['Standing quietly', 'அமைதியாக நிற்கிறோம்'], end: ['Go well and come back well!', 'நல்லபடியா போயிட்டு வாங்க!'],
    word: [['Whoever feeds a guest never has an empty pot.', 'விருந்தினருக்கு சோறு போட்டவர் வீட்டில் பானை காலியாகாது.'], ['Water one plant every day. You will see how your mind gets calm.', 'தினமும் ஒரு செடிக்கு தண்ணீர் ஊத்துங்க; மனசு அமைதியாகும்.'], ['In this village we share every festival. That is our wealth.', 'இந்த ஊரில் எல்லா திருவிழாவும் எல்லாருக்கும் தான்; அதுதான் நம் சொத்து.']],
    about: ['My grandfather lit this same lamp. I light it at sunrise and at sunset.', 'என் தாத்தா ஏத்தின அதே விளக்கு இது. காலையும் மாலையும் நான் ஏத்துறேன்.'] },
};
const B = { word: ['A good word for today', 'இன்றைக்கு ஒரு நல்ல வார்த்தை'], about: ['Ask about this place', 'இந்த இடத்தைப் பற்றி கேட்க'], bye: ['We will go now', 'போய் வருகிறோம்'], talk: ['Talk to ', ''] };
const L = (p) => p[boardLang() === 'ta' ? 1 : 0], kind = (id) => id === 'church' ? 'church' : /masjid|rahman|jaami/i.test(id) ? 'masjid' : 'temple';
export const elderName = (id) => N[id] ? L(N[id]) : '';
export const elderLabel = (id) => boardLang() === 'ta' ? elderName(id) + ' · பேச' : B.talk[0] + elderName(id);
export function createElders(c) {
  return function talk(id, av) {
    const T = W[kind(id)], name = elderName(id), g = av && av.group, wasP = av && av.pose, t0 = av && av.poseT; if (g && kind(id) !== 'church' && !/aarti|pray/.test(wasP || '')) g.rotation.y = Math.atan2(c.state.x - g.position.x, c.state.z - g.position.z);
    const say = (p) => { c.dialog(name + '\n\n"' + L(p) + '"', [{ label: L(B.bye), cls: 'primary' }]); }, gift = () => { if (c.life.elderDay !== c.day() + id) { c.life.elderDay = c.day() + id; c.gain('fun', 4); c.gain('love', 3); c.save(); } };
    c.dialog(name + '\n\n"' + L(T.hi) + '"', [
      { label: L(T.pray), cls: 'primary', fn() { const du = kind(id) === 'masjid'; if (du && av && !/pray/.test(wasP || '')) av.setPose('offer'); c.busy(L(T.doing), 8, { pose: du ? 'offer' : kind(id) === 'church' ? 'sitpray' : 'attend', cleanup() { if (du && av && av.pose === 'offer') { av.setPose(wasP); av.poseT = t0; } }, onEnd() { gift(); c.gain('energy', 4); c.draw(); c.say(name + ': "' + L(T.end) + '"', 4200); } }); } },
      { label: L(B.word), fn() { gift(); c.draw(); say(T.word[c.dayN() % T.word.length]); } }, { label: L(B.about), fn: () => say(T.about) }, { label: L(B.bye) }]);
  };
}
