/* Fallback settings. Once the database is connected, the Admin → Settings page overrides all of this. */
window.AQ_CONFIG={
supabaseUrl:"https://hizcjdptzqttkzlwbhuj.supabase.co",
supabaseKey:"sb_publishable_gy3devyen82DKzi-8I9xEg_EEF2KUpH", /* public key, safe in the browser. Never put a service_role key here. */
name:"Aquaform",
tagline:"Your Clothes. Our Care. Delivered.",
intro:"We collect from your door, clean every garment with professional care, then deliver it fresh, pressed and ready to wear.",
whatsapp:"", /* e.g. "971501234567" (country code, no + or spaces). You can also set it in /admin */
areas:["Al Nahda, Sharjah","Al Taawun, Sharjah","Al Majaz, Sharjah","Al Khan, Sharjah","Muwaileh, Sharjah","Rolla, Sharjah","Al Qasimia, Sharjah","Al Nahda, Dubai","Al Qusais, Dubai","Dubai Marina","Other (write in notes)"],
slots:["9:00 – 12:00","12:00 – 15:00","15:00 – 18:00","18:00 – 21:00"],
/* [item, service, price, express price, hours, express hours] */
prices:[["Shirt","Wash & Iron",6,9,48,24],["Shirt","Dry Cleaning",10,15,72,48],["Shirt","Steam Ironing",3,5,24,12],["T-Shirt","Wash & Iron",5,8,48,24],["T-Shirt","Wash & Fold",3,5,48,24],["Trousers","Wash & Iron",7,10,48,24],["Trousers","Dry Cleaning",12,18,72,48],["Trousers","Steam Ironing",4,6,24,12],["Suit (2-piece)","Dry Cleaning",35,50,96,48],["Suit (2-piece)","Premium Care",55,75,120,72],["Suit (2-piece)","Steam Ironing",12,18,24,12],["Abaya","Dry Cleaning",25,38,72,48],["Abaya","Premium Care",45,65,120,72],["Kandura","Wash & Iron",8,12,48,24],["Kandura","Dry Cleaning",14,20,72,48],["Bedsheet","Washing",15,22,72,48],["Blanket","Washing",30,45,96,48],["Curtain (per panel)","Washing",35,50,120,72],["Curtain (per panel)","Dry Cleaning",50,70,120,72]]
};
