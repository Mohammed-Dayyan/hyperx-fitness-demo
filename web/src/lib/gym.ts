import type { Review } from './types'

// Facts below come from the gym's public Google listing and Instagram posts.
// Anything not confirmed there is flagged with `confirm: true` and shown as demo data.
export const GYM = {
  id: 'gym_hyperx_jayanagar',
  name: 'HyperX Fitness Gym',
  short: 'HyperX',
  area: 'Jayanagar',
  address: '1st Block, Byrasandra, Jayanagar, Bengaluru',
  landmark: 'Near Madhavan Park',
  plusCode: 'WHMQ+R38',
  phone: '+91 80889 32419',
  phoneRaw: '918088932419',
  instagram: 'hyper_x_fitnessjayanagar',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=HYPER+X+FITNESS+Jayanagar+Bengaluru',
  rating: 5.0,
  reviewCount: 27,
  closes: '9 PM',
  opens: '5:30 AM', // confirm with owner
  hoursConfirmed: false,
  taglines: {
    hero: 'Therapy, but make it heavy.',
    sign: 'Stronger every day.',
    triad: 'Train smart · Stay healthy · Live stronger',
  },
  services: ['Strength training', 'CrossFit', 'Cycling', 'Dance fitness', 'Steam'],
  facilities: ['Weight loss', 'Weight gain', 'Customised diet plan', 'BMI check', 'Modern equipment', 'Certified trainers', 'Steam', 'Shower'],
} as const

export const GST_RATE = 0.18

/** Opening hours used for crowd meter + check-in sim. Opening time is an assumption. */
export const OPEN_HOUR = 5.5
export const CLOSE_HOUR = 21

// Real Google reviews (5.0★). First name + initial only.
export const REVIEWS: Review[] = [
  { id: 'r1', author: 'Lokesh L.', ago: '7 months ago', real: true, text: 'I’ve been working out here for a few months and absolutely love it. The trainers are incredibly knowledgeable and always willing to correct your form or offer advice. The facility is spotless, the equipment is well-maintained. Highly recommend for both beginners and pros.' },
  { id: 'r2', author: 'Sharran N.', ago: '5 months ago', real: true, text: 'Excellent gym with a great atmosphere. Special thanks to Coach Roman Shiva for his professional guidance, constant motivation, and support throughout my fitness journey.' },
  { id: 'r3', author: 'Nikita T.', ago: '3 months ago', real: true, text: 'Great gym, clean and friendly staff. Clean gym, helpful trainers and great vibes. Worth joining: good machines and positive environment.' },
  { id: 'r4', author: 'Mahendra V.', ago: '7 months ago', real: true, text: 'Well-maintained equipment, supportive trainers, and a motivating atmosphere. The staff is friendly, the space is clean and organized, and the energy here keeps you consistent.' },
  { id: 'r5', author: 'Likhith R.', ago: '5 months ago', real: true, text: 'Roman Shiva, the best trainer in the gym. He has a good physique and helps me in workouts.' },
  { id: 'r6', author: 'Surya S.', ago: '3 months ago', real: true, text: 'Very excellent and budget friendly gym, and the staff is very good.' },
  { id: 'r7', author: 'Sayeed', ago: '7 months ago', real: true, text: 'Super clean place, the equipment is awesome and the trainers are really professional.' },
  { id: 'r8', author: 'Alankrit N.', ago: '3 months ago', real: true, text: 'Best gym in the town. Well behaved staff and coaches.' },
  { id: 'r9', author: 'Mohammed S.', ago: '7 months ago', real: true, text: 'Clean, and the gym equipment is excellent. Must visit.' },
  { id: 'r10', author: 'Usha N.', ago: 'a week ago', real: true, text: 'Love the gym.' },
]

export const COMPETITORS = [
  { name: 'HyperX Fitness (you)', rating: 5.0, reviews: 27, website: false, you: true },
  { name: 'High Fitness Club', rating: 4.4, reviews: 462, website: false, you: false },
]
