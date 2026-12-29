// Everything about a game that isn't the game itself.
export const games = [
  {
    id: 'tangkap', name: 'Tangkap', gesture: 'drag', seconds: 30, bg: '#ffb3d0', ink: '#3d0a26', paper: '#ffffff', key: '#d9ec4f', font: '"Bagel Fat One"', size: 1,
    line: 'catch more ketupat than a bot that taught itself to play.',
    how: 'drag the tray. ketupat is 1 point, duit raya is 3, firecrackers cost you 2.',
    title: 'Tangkap: beat the bot at catching ketupat', description: 'A 30-second catching game. Your rival is a bot that learned to play by itself, over 35,600 rounds. Free, in your browser.',
  },
  {
    id: 'tarik', name: 'Tarik', gesture: 'hold', seconds: 35, bg: '#ffc21a', ink: '#2a1206', paper: '#fff4d9', key: '#ff8a5c', font: '"Shrikhand"', size: 1.04,
    line: 'pull teh tarik higher than anyone ever should.',
    how: 'hold to pull, slide to keep the glass under it, let go before you run dry. three glasses.',
    title: 'Tarik: how high can you pull a teh tarik?', description: 'Hold to pull the tea higher, slide to catch it, let go before the jug runs dry. Three glasses, about 35 seconds. Free, in your browser.',
  },
  {
    id: 'chope', name: 'Chope', gesture: 'flick', seconds: 40, bg: '#aee4cd', ink: '#12302c', paper: '#ffffff', key: '#ffc928', font: '"Bowlby One"', size: 0.82,
    line: 'reserve tables with tissue packets before the aunties sit down.',
    how: 'flick a packet up at any table that frees up. the far ones are worth more. tapping works too.',
    title: 'Chope: reserve the table with a packet of tissue', description: 'A 40-second food court game. Flick tissue packets onto empty tables before the aunties get there. Free, in your browser.',
  },
];
export const game = (id) => games.find((g) => g.id === id);
