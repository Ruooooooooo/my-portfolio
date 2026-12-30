for (const [key,id] of [
 [
  "p03-alt-pen",
  "supp-572af26263ab9ecaf700"
 ],
 [
  "p03-alt-pan",
  "supp-d3740e56480ae9b0b9ae"
 ],
 [
  "tin",
  "supp-a03e7f11091f60176bd2"
 ],
 [
  "ten",
  "supp-c3b91d4d84857351aacb"
 ],
 [
  "A blue pen, please.",
  "supp-a6d60dfd2437edb81300"
 ],
 [
  "What color?",
  "supp-e3e54fde540886eb6adb"
 ],
 [
  "For my desk.",
  "supp-5e711307d2dfb71b5d05"
 ]
]) { if (!Object.hasOwn(SOUNDS,key)) SOUNDS[key]=id; }
