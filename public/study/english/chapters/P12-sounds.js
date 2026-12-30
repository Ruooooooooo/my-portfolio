for (const [key,id] of [
 [
  "Room two at twelve?",
  "supp-b4d73d079e7a4acaa451"
 ],
 [
  "Same room as last time?",
  "supp-4e341f2c38fa0ab164da"
 ],
 [
  "Here's your pass.",
  "supp-38214931072b4f83668a"
 ],
 [
  "Sorry, which room?",
  "supp-ef4658694763d9dd7f6e"
 ],
 [
  "Room six at ten. Right.",
  "supp-cbbfcd827cc66438ac43"
 ],
 [
  "Kim, number twenty-one. Take a sticker. Leave the camera here. Room eight at three.",
  "supp-3775f39663fd20114a4b"
 ]
]) { if (!Object.hasOwn(SOUNDS,key)) SOUNDS[key]=id; }
