// The good stuff. `old` pieces already live somewhere else on the site and only get a window here.
export const pieces = [
  { id: 'bunga-api', name: 'bunga api', for: 'raya', line: 'light the kampung. then write your wish with a sparkler.', what: 'they make a picture with their own wish and your name in lights. people post that by themselves.', does: 'write your wish', bg: '#1a1033', ink: '#ffffff', exposure: 1.15, keep: 'my raya wish',
    title: 'Bunga api: a playable Raya campaign', description: 'Light the pelita along a kampung river, watch the gate spell your brand in fire, then write a Raya wish in the air with a sparkler and keep the picture.' },
  { id: 'claw', name: 'the claw', for: 'malls and roadshows', line: 'drag to aim. let go to drop.', what: 'the queue-stopper from every mall, on their phone. it only holds if they aim well, so the voucher goes to skill, not luck.', does: 'win something', bg: '#160c22', ink: '#ffffff', exposure: 1.02, keep: 'look what i won',
    title: 'The claw: a 3D claw machine for your brand', description: 'A claw machine with your sign on top and your prizes inside. Real weight, real grip, no secret odds. Aim well and the voucher drops out.' },
  { id: 'batik', name: 'batik', for: 'merdeka and fashion', line: 'trace the flower with hot wax. or draw your own.', what: 'everybody ends up with a cloth nobody else has, with your label sewn on the corner. print the best one for real.', does: 'make a cloth', bg: '#f6efe0', ink: '#1a1246', exposure: 1, keep: 'i made this batik',
    title: 'Batik: draw one, wear one', description: 'Draw with hot wax, pour the dye, wash the wax away. The pattern repeats itself into a real-looking batik cloth with your label sewn on.' },
  { id: 'roti', name: 'roti', for: 'food brands', line: 'flick it up.', what: 'one thumb, one dough, and a number to beat: how wide before it tears? everybody has an uncle who says he can do better.', does: 'throw the dough', bg: '#120d22', ink: '#ffffff', exposure: 1, keep: 'my roti',
    title: 'Roti: throw the dough, mind the holes', description: 'Flick the dough into the air at your own mamak stall. It spins, stretches and gets thinner until it tears. Cook it before that, with your flag on top.' },
];
export const piece = (id) => pieces.find((p) => p.id === id);
