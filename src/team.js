// Each key is a job on the set. Removing a row leaves an anonymous stand-in at that job.
// Only add a supplied LinkedIn slug after the person agrees to appear.
// prettier-ignore
export const cast = {
  call:   { name: 'Riccardo Belli Contarini', role: 'CEO', line: 'Two minutes. Give me two more minutes.', linkedin: 'riccardobellicontarini', cut: 'curtains', hair: '#382029', beard: 'shadow', height: 1.01, accent: '#893d60' },
  brain:  { name: 'Andrea Belli Contarini', role: 'CTO', line: 'That’s the company brain. Mind the plug.', cut: 'part', hair: '#311d26', smile: true, height: 1.06, accent: '#bb3655' },
  phone:  { name: 'Edoardo Trovaioli', role: 'Account Executive', line: 'Can I call you back? I’m on the phone.', cut: 'coils', hair: '#803d20', beard: 'short', smile: true, height: 1, accent: '#bc3321' },
  code:   { name: 'Giovanni Fiore', role: 'Engineer', line: 'Don’t touch anything. It finally works.', linkedin: 'giovanni-fiore-8877331b6', cut: 'quiff', hair: '#301e2b', width: 0.9, height: 1, accent: '#30618c' },
  enter:  { name: 'Paolo Pagliarini', role: 'Engineer', line: 'Just one more test. Then we ship.', cut: 'middle', hair: '#72381f', height: 1, accent: '#097562' },
  coach:  { name: 'Tommaso Misiti', role: 'Training & Coaching', line: 'Eyes on the hoop. Even on the easy ones.', cut: 'waves', hair: '#1e1724', beard: 'short', width: 1.06, height: 1, accent: '#af451c' },
  marker: { name: 'Filippo Bartoletti', role: 'Training', line: 'Any questions? Not you, fax machine.', cut: 'gold', hair: '#bd6c30', smile: true, width: 1.16, height: 1.03, accent: '#185caa' },
  slides: { name: 'Tiziano', role: 'Training', line: 'Last slide. I said that six slides ago.', cut: 'halo', hair: '#201725', glasses: true, height: 1.02, accent: '#93601d' },
  film:   { name: 'Giulio Melillo', role: 'Head of Content', line: 'Great take. Can the scooter sign a release?', cut: 'fringe', hair: '#2f1e26', smile: true, height: 1, accent: '#8b394a' },
}

export function profile(job) {
  return cast[job] || { role: 'Team', line: 'Welcome!', style: 0, accent: '#245b58' }
}
