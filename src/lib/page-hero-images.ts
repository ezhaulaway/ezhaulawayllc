import { createResponsiveImages } from "./responsive-images";
import parker800 from "@/assets/real-parker-crew-trailer-800.webp";
import parker1200 from "@/assets/real-parker-crew-trailer-1200.webp";
import crew640 from "@/assets/real-crew-on-trailer-640.webp";
import crew1000 from "@/assets/real-crew-on-trailer-1000.webp";
import couch640 from "@/assets/real-furniture-couch-640.webp";
import couch1000 from "@/assets/real-furniture-couch-1000.webp";
import couch1280 from "@/assets/real-furniture-couch-1280.webp";
import wagon640 from "@/assets/real-household-wagon-640.webp";
import wagon1280 from "@/assets/real-household-wagon-1280.webp";
import ben640 from "@/assets/real-basement-ben-640.webp";
import ben1000 from "@/assets/real-basement-ben-1000.webp";
import whatWeTake640 from "@/assets/real-IMG_5076-640.webp";
import whatWeTake1000 from "@/assets/real-IMG_5076-1000.webp";

/** Real job photos for inner-page heroes that used to leave the right column empty. */
const images = {
  [parker1200]: { src: parker1200, srcSet: `${parker800} 800w, ${parker1200} 1200w` },
  [crew1000]: { src: crew1000, srcSet: `${crew640} 640w, ${crew1000} 1000w` },
  [couch1280]: {
    src: couch1280,
    srcSet: `${couch640} 640w, ${couch1000} 1000w, ${couch1280} 1280w`,
  },
  [wagon1280]: { src: wagon1280, srcSet: `${wagon640} 640w, ${wagon1280} 1280w` },
  [ben1000]: { src: ben1000, srcSet: `${ben640} 640w, ${ben1000} 1000w` },
  [whatWeTake1000]: { src: whatWeTake1000, srcSet: `${whatWeTake640} 640w, ${whatWeTake1000} 1000w` },
};

export const { responsiveImage, heroPreload } = createResponsiveImages(images);
