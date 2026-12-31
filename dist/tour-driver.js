import {towerCaption} from './tower-narration.js';
import {shibuyaCaption} from './shibuya-text.js?v=invite82';
import {localeKey} from './ui-locale.js?v=resume3';
import {captions} from './tour-subtitles.js';
import {nightAudio,lines} from './koharu-night.js';

// Keep the Japanese script as the audio key. Only the HUD reads these
// translations. Times within a cue are seconds from the start of that clip.
const en={
 open:[[0,"Good evening. I'm Koharu, your driver."],[2.45,"It's really coming down tonight."]],
 depart:[[0,"But Tokyo looks even more beautiful in the rain."],[3.75,"Shall we head out?"]],
 six:[[0,"GINZA 0 is on your left."],[2.361,"It looks like a row of curtains made of light."]],
 noh:"There's a Noh theater downstairs.",
 back:[[0,"Back at Ginza Crossing."],[2.02,"YOSTUKOSHI on the right, GINZA YAKOU’s clock tower on the left."]],
 clock:"I always check the time on that clock tower.",
 faces:"Four clock faces. You can read it from any direction.",
 alley:"There's a place just off Namiki Street that serves rice cooked in an iron pot.",
 hungry:"I always order too much yakitori while I wait.",
 train:"The Yurakucho tracks are up ahead.",
 windows:"Look at those train windows. One long ribbon of light.",
 view:"You can change the camera view. I like the view from the driver's seat.",
 hall:"On the right is the Tokyo International Forum.",
 events:"There are eight halls for conferences and concerts here.",
 ship:"See how those white ribs look like the hull of a ship?",
 afloat:"At night, it looks like a ship floating behind the glass.",
 suits:"During the day, this place is full of people in suits.",
 quiet:[[0,"At night, it's suddenly so quiet."],[3.55,"I prefer it this way."]],
 station:"Tokyo Station is coming up on the right.",
 brick:[[0,"The red brick station is over a century old."],[3.85,"Now the lights of skyscrapers shine behind it."]],
 unfair:"I like waiting for the light to change here.",
 north:"Next stop, Nihonbashi.",
 more:"Wish we could stay a little longer? Me too.",
 avenue:"We're on Eitai Street.",
 look:"Watch the lanterns change from indigo to vermilion.",
 lantern:"Indigo is definitely my favorite.",
 lanternLove:"Sorry, I got distracted. We're almost at Nihonbashi.",
 bridge:"You know those road signs that tell you how far it is to Tokyo?",
 origin:"Nihonbashi Bridge is one of the points they measure from.",
 kirin:"There's a winged kirin on the bridge.",
 zoo:"A mythical creature, not a giraffe!",
 store:[[0,"On the left is YOSTUKOSHI’s main store."],[3.511,"The lights by the entrance look especially warm in the rain."]],
 bank:[[0,"Look at those majestic columns."],[3.25,"I hope buildings like this stay with us forever."]],
 tower:"That’s Nihonbashi Yotsui Tower, next to the stone bank.",
 city:"A skyscraper right beside a historic building. That's Tokyo for you.",
 coredo:[[0,"This is Amaori."],[1.496,"See how the lights in the windows seem to spill onto the road?"]],
 cafe:"For our last stop, I know an interesting little café.",
 amazed:"Maybe I'll stop by for tea on my next day off.",
 bye:[[0,"Here we are."],[1.8,"I talked quite a bit tonight, didn't I?"],[5.65,"Thank you for riding with me."],[8.55,"I hope to see you again."]],
 fast:"Of course. I'll pick up the pace.",
 slow:"Yes, I like this pace better too."
};
const subtitles = new Map(Object.entries(lines).map(([id,cue])=>[cue,id]));
export function isKoharu(){return true}
export function driverText(line,seconds=0){
 const tower=towerCaption(line,localeKey);if(tower)return tower;
 const west=shibuyaCaption(line,localeKey);if(west)return west;
 const id=subtitles.get(nightAudio.get(line));
 const text=en[id];
 const segments=captions[localeKey]?.[id];
 if(Array.isArray(text)){
  let i=0;
  while(i+1<text.length && seconds>=text[i+1][0])i++;
  return segments?.[i]??text[i][1];
 }
 return segments?.[0]??text??line.replaceAll(/あかり|Akari/g,'Koharu');
}
