/* Character packs. Each animal has six poses at assets/animals/<id>/pose-1.webp ... pose-6.webp.
   CHARACTER_POSES maps each semantic role to the pose number(s) that suit it, from the Stage 1 visual review
   and the Stage 2 re-check. One pose may serve several roles. A role an animal lacks falls back to that
   animal's idle pose, never to another animal. See docs/pose-manifest.md for the reasoning and confidence. */
const CHARACTERS=['bunny','puppy','kitten','penguin','panda','fox','parrot','chameleon','dragon','turtle','hamster','bear'].map(id=>({id}));
const CHARACTER_POSES={
  bunny:    {idle:[1], wave:[2], cheer:[5], jump:[6], rest:[3], shy:[4]},
  puppy:    {idle:[1], playful:[2], rest:[3], shy:[4], wave:[5], jump:[6]},
  kitten:   {idle:[1], wave:[2,4], rest:[3], shy:[5], cheer:[6]},
  penguin:  {idle:[1], wave:[2], playful:[3], rest:[4], shy:[5], cheer:[6]},
  panda:    {idle:[1], wave:[2], rest:[3], shy:[4], jump:[5], cheer:[6]},
  fox:      {idle:[1], playful:[2], rest:[3], wave:[4], shy:[5], cheer:[6]},
  parrot:   {idle:[1], cheer:[2], playful:[3], rest:[4], wave:[5], jump:[6], shy:[1]},   /* no shy pose: calm, friendly fallback */
  chameleon:{idle:[1], playful:[2], rest:[3], wave:[4], content:[5], cheer:[6]},
  dragon:   {idle:[1], jump:[2,6], rest:[3], wave:[4], cheer:[5], shy:[1]},            /* no shy pose: calm, friendly fallback */
  turtle:   {idle:[1], playful:[2], rest:[3], wave:[4], shy:[5], cheer:[6]},
  hamster:  {idle:[1], playful:[2], rest:[4], shy:[5], cheer:[6]},                     /* pose 3 is tentative, left unmapped */
  bear:     {idle:[1], wave:[2], rest:[3], cheer:[4], shy:[5], jump:[6]}
};
const COMPANION_KEY='cozypals.companion'; // stored apart from task data (cozypals.v2)
const DEFAULT_COMPANION='bunny';
const Companion={
  id:(()=>{try{const v=localStorage.getItem(COMPANION_KEY);return CHARACTERS.some(c=>c.id===v)?v:DEFAULT_COMPANION;}catch(e){return DEFAULT_COMPANION;}})(),
  set(id){
    if(!CHARACTERS.some(c=>c.id===id)) return;
    this.id=id;
    try{localStorage.setItem(COMPANION_KEY,id);}catch(e){}
  }
};
// First pose number for a role in a pack; falls back to the pack's idle pose.
function poseNumber(pack,role){
  const map=CHARACTER_POSES[pack]||{};
  const list=map[role]||map.idle||[1];
  return list[0];
}
