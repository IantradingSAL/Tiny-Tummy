/*
 * Static product catalog — the fallback used until Supabase is connected.
 *
 * Each product:
 *   handle    unique slug, also the image file name: images/<handle>.jpg
 *   name      display name
 *   category  'purees' | 'meals' | 'cakes'
 *   age       age suitability label
 *   price     number in USD, or null to hide the price until you set it
 *   desc      short description
 *   image     photo (the online store's product photo on the Shopify image server)
 *
 * Run  tools/get-photos.mjs  on your own computer to download the real
 * photos from the live Shopify store into images/ with these exact names.
 * Edit prices here (or manage everything from dashboard.html once Supabase
 * is connected — see js/supabase-config.js).
 */
const TT_PRODUCTS = [
  {
    handle: 'puree-pack',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/WhatsAppImage2024-11-16at1.54.29PM_2.jpg?width=600',
    name: 'Puree Pack',
    category: 'purees',
    age: '6M+',
    price: null,
    desc: 'A starter bundle of our four signature purees: Ratatouille, Milletflower, Heartbeet and Tropical Quinoa.'
  },
  {
    handle: 'ratatouille',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/ratatouille20230304135443_IMG_0109_2d01dbd3-e09f-492c-aa7c-df75e8282628.jpg?width=600',
    name: 'Ratatouille',
    category: 'purees',
    age: '6M+',
    price: null,
    desc: 'A gentle garden-vegetable puree, cooked the slow way.'
  },
  {
    handle: 'milletflower',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/mileltflower1.jpg?width=600',
    name: 'Milletflower',
    category: 'purees',
    age: '6M+',
    price: null,
    desc: 'Creamy millet blended with cauliflower for tiny first tastes.'
  },
  {
    handle: 'heartbeet',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/IMG_9055-Enhanced-NR_030500f0-1d34-4894-867a-425e459786d2.jpg?width=600',
    name: 'Heartbeet',
    category: 'purees',
    age: '6M+',
    price: null,
    desc: 'Sweet beetroot puree packed with color and iron.'
  },
  {
    handle: 'tropical-quinoa',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/IMG_8961-Enhanced-NR_74fd37d6-5509-4782-8543-997538dc3a3a.jpg?width=600',
    name: 'Tropical Quinoa',
    category: 'purees',
    age: '6M+',
    price: null,
    desc: 'Quinoa with a sunny mix of tropical fruit.'
  },
  {
    handle: 'labneh',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/IMG_9699-Enhanced-NR.jpg?width=600',
    name: 'Labneh',
    category: 'meals',
    age: '7M+',
    price: null,
    desc: 'Homestyle labneh made from full-fat cow’s milk.'
  },
  {
    handle: 'tiny-balls-24m',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/IMG_8746-Enhanced-NR.jpg?width=600',
    name: 'Tiny Balls (24M+)',
    category: 'meals',
    age: '24M+',
    price: null,
    desc: 'Bite-size energy balls with biscuits, walnuts, cocoa, carob molasses and real vanilla.'
  },
  {
    handle: 'cake',
    image: 'https://cdn.shopify.com/s/files/1/0697/8345/3953/files/Smash_Cake.jpg?width=600',
    name: 'Baby-Friendly Cake',
    category: 'cakes',
    age: '12M+',
    price: null,
    desc: 'Celebration cakes made with baby-friendly ingredients — ask us about flavors.'
  }
];

const TT_CATEGORIES = [
  { key: 'purees', label: 'Purees', note: 'All purees are suitable for 6M+' },
  { key: 'meals',  label: 'Finger Food', note: 'All meals are suitable for 7M+' },
  { key: 'cakes',  label: 'Cakes', note: 'Baby-friendly celebration cakes' }
];

const TT_CONTACT = {
  phone: '+96170341002',
  phoneDisplay: '+961 70 341 002',
  whatsapp: '+96170341002',      // WhatsApp ordering number
  whatsappDisplay: '+961 70 341 002',
  email: 'tinytummylb@outlook.com',
  instagram: 'https://www.instagram.com/tinytummylb/',
  facebook: 'https://www.facebook.com/tinytummylb/'
};
