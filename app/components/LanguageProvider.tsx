"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Language = "en" | "ta";
const translations: Record<string, string> = {
  "Home":"முகப்பு","Find shops":"கடைகளைக் காண்க","Compare prices":"விலைகளை ஒப்பிடு","Compare products":"பொருட்களை ஒப்பிடு","Explore shops":"கடைகளைக் காண்க","Build your list":"பட்டியலை உருவாக்கு","My list":"என் பட்டியல்","Account":"கணக்கு",
  "Everyday needs.":"அன்றாடத் தேவைகள்.","Better deals.":"சிறந்த விலைகள்.","Compare prices from local shops in Tiruchirappalli and make every shopping trip count.":"திருச்சியில் உள்ள கடைகளின் விலைகளை ஒப்பிட்டு புத்திசாலித்தனமாக வாங்குங்கள்.",
  "Explore local shops":"அருகிலுள்ள கடைகளைக் காண்க","Made for shoppers across Trichy":"திருச்சி மக்களுக்காக உருவாக்கப்பட்டது",
  "What would you like to do?":"நீங்கள் என்ன செய்ய விரும்புகிறீர்கள்?","Everything you need for a smarter local shopping trip.":"சிக்கனமான உள்ளூர் ஷாப்பிங்கிற்குத் தேவையான அனைத்தும்.",
  "Find nearby shops":"அருகிலுள்ள கடைகள்","Shopping list":"ஷாப்பிங் பட்டியல்","See the prices of everyday essentials across local shops.":"உள்ளூர் கடைகளில் அன்றாடப் பொருட்களின் விலைகளைப் பாருங்கள்.","Discover approved stores around your neighbourhood.":"உங்கள் பகுதியில் அங்கீகரிக்கப்பட்ட கடைகளைக் கண்டறியுங்கள்.","Keep your essentials together and compare your basket.":"தேவையான பொருட்களைச் சேர்த்து மொத்த விலையை ஒப்பிடுங்கள்.","Build your list":"பட்டியலை உருவாக்கு",
  "Shop by category":"வகை வாரியாக வாங்குங்கள்","Find the everyday products you need, all in one place.":"அன்றாடத் தேவையான பொருட்களை ஒரே இடத்தில் கண்டறியுங்கள்.","Discover Trichy shops":"திருச்சி கடைகளைக் கண்டறியுங்கள்",
  "Compare shop prices":"கடை விலைகளை ஒப்பிடுங்கள்","Compare the same product and pack size across approved Trichy shops.":"திருச்சியில் அங்கீகரிக்கப்பட்ட கடைகளில் ஒரே பொருளின் விலையை ஒப்பிடுங்கள்.",
  "Search product or shop...":"பொருள் அல்லது கடையைத் தேடுங்கள்...","All areas":"அனைத்து பகுதிகளும்","All categories":"அனைத்து வகைகளும்",
  "Lowest available price":"குறைந்த விலை","Biggest price difference":"அதிக விலை வித்தியாசம்",
  "Loading shop prices...":"கடை விலைகள் ஏற்றப்படுகின்றன...","No matching prices found.":"பொருத்தமான விலைகள் இல்லை.",
  "Add to shopping list":"ஷாப்பிங் பட்டியலில் சேர்","Added to my list":"என் பட்டியலில் சேர்க்கப்பட்டது",
  "Shop details":"கடை விவரங்கள்","Price history":"விலை வரலாறு","Report":"புகார்",
  "Find approved local shops":"அங்கீகரிக்கப்பட்ட உள்ளூர் கடைகள்","Search shops or areas...":"கடை அல்லது பகுதியைத் தேடுங்கள்...",
  "Your shopping list":"உங்கள் ஷாப்பிங் பட்டியல்","Save your everyday essentials and compare the total basket price across shops.":"அன்றாடப் பொருட்களைச் சேர்த்து, கடைகளின் மொத்த விலையை ஒப்பிடுங்கள்.",
  "Customer profile":"வாடிக்கையாளர் சுயவிவரம்","Full name":"முழுப் பெயர்","Mobile number":"மொபைல் எண்","Your area":"உங்கள் பகுதி",
  "Save profile":"சுயவிவரத்தைச் சேமி","Log out":"வெளியேறு","Sign up":"புதிய கணக்கு","Log in":"உள்நுழை",
  "Email address":"மின்னஞ்சல் முகவரி","Password":"கடவுச்சொல்","Create account":"கணக்கை உருவாக்கு",
  "Shop owner login":"கடை உரிமையாளர் உள்நுழைவு","Register your shop":"உங்கள் கடையைப் பதிவு செய்யுங்கள்",
  "Tamil":"தமிழ்","English":"ஆங்கிலம்"
};
const LanguageContext = createContext<{language:Language; toggle:()=>void; t:(value:string)=>string}>({language:"en",toggle:()=>{},t:(v)=>v});
export function LanguageProvider({children}:{children:React.ReactNode}) {
  const [language,setLanguage]=useState<Language>("en");
  useEffect(()=>{const saved=localStorage.getItem("smart-deal-language");if(saved==="ta"||saved==="en")setLanguage(saved)},[]);
  const toggle=()=>setLanguage(current=>{const next=current==="en"?"ta":"en";localStorage.setItem("smart-deal-language",next);return next});
  useEffect(()=>{document.documentElement.lang=language==="ta"?"ta":"en"},[language]);
  const value=useMemo(()=>({language,toggle,t:(value:string)=>language==="ta"?(translations[value]??value):value}),[language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useLanguage(){return useContext(LanguageContext)}
