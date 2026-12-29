const P = {
  money: 'M4 7h16v12H4zM4 7l11-3v3M15 13h5', learn: 'M4 5c3-1 6 0 8 2 2-2 5-3 8-2v13c-3-1-6 0-8 2-2-2-5-3-8-2zM12 7v13', community: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.700 3 5.500',
  advisor: 'M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5', risk: 'M4 19h16M5 15l4-5 4 3 6-8M15 5h4v4', fund: 'M7 6h10M8 6v3c-2 1-3 3-3 5v6h14v-6c0-2-1-4-3-5V6M9 15h6', rewards: 'M12 4l2.400 5 5.600.7-4 3.900 1 5.400-5-2.700L7 19l1-5.400-4-3.900 5.600-.7z',
  Home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', Food: 'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M16 3c-2 2-2 7 0 9v9', Travel: 'M5 16V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v8zM5 11h14M8 16v3M16 16v3', Shopping: 'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0', Bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', Fun: 'M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 8v10', Health: 'M12 20s-8-5-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20z',
  Income: 'M12 4v13M6 11l6 6 6-6M5 20h14', Savings: 'M7 6h10M8 6v3c-2 1-3 3-3 5v6h14v-6c0-2-1-4-3-5V6',
};
export const icon = n => `<svg class="icon i-${n}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
