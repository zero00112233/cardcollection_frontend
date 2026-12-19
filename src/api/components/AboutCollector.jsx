import React from "react";
import { Link } from "react-router-dom";
import "./AboutCollector.css";

function AboutCollector() {
  return (
    <section
      className="about-collector"
      aria-labelledby="about-collector-title"
    >
      <div className="about-collector-container">

        {/* A gyűjtő portréja */}

        <figure className="collector-portrait">

          <div className="collector-portrait-frame">

            <img
              src={`${import.meta.env.BASE_URL}images/about-collector.jpg`}
              alt="A játékkártya-gyűjtő portréja"
              className="collector-portrait-image"
              loading="lazy"
              width="900"
              height="1200"
            />

          </div>

          <figcaption className="collector-portrait-caption">

            <span className="collector-name">
              Pádi Zoltán
            </span>

            <span className="collector-role">
              Játékkártya-gyűjtő
            </span>

            <div
              className="collector-symbols"
              aria-hidden="true"
            >
              <span>♠</span>
              <span>♥</span>
              <span>♣</span>
              <span>♦</span>
            </div>

          </figcaption>

        </figure>

        {/* Bemutatkozás */}

        <div className="about-collector-content">

          <span className="about-collector-eyebrow">
            Ismerd meg a gyűjtőt
          </span>

          <h2
            id="about-collector-title"
            className="about-collector-title"
          >
            Üdvözöllek a játékkártyák világában!
          </h2>

          <div
            className="about-collector-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          {/* Bemutatkozó szöveg */}

          <div className="about-collector-biography">

            <p className="about-collector-text">
              Örülök, hogy véletlenül – vagy talán nem is annyira
              véletlenül – rátaláltál a honlapomra. Ha érdekel
              a játékkártyák világa, akkor máris van egy közös
              érdeklődési területünk.
            </p>

            <p className="about-collector-text">
              Nálam ez a hobbi fokozatosan alakult ki.
              Gyerekkoromban sokat kártyáztunk otthon.
              Kezdetben egyszerű, gyerekeknek való játékokat
              játszottunk, de előkerült a römi, a kanaszta
              és a snapszer is. Később az ulti és a tarokk
              is a kedvenceim közé került. Engem azonban
              nemcsak a játék érdekelt, hanem maga
              a játékszer, a kártya is.
            </p>

            <p className="about-collector-text">
              Még gyerekkoromban hallottam egy kártyákról
              szóló rádióműsort, amely nagyon megfogott.
              Olyan kártyákról is beszéltek benne, amilyeneket
              addig még soha nem láttam. Ez igazán
              felkeltette a kíváncsiságomat.
            </p>

            <p className="about-collector-text">
              Az első kártyapaklikat még középiskolásként,
              majd egyetemistaként szereztem be, elsősorban
              azért, hogy játsszak velük. Gyűjteményem
              alapját az utazásaim során vásárolt első
              paklik alkották. Nagy lendületet adott
              a gyűjtésnek, amikor egy régiségkereskedő
              barátomtól két 19. századi kártyapaklit
              vásároltam. Akkor még azt sem tudtam pontosan,
              hogy mi került a birtokomba.
            </p>

            <p className="about-collector-text">
              1991-ben, <em>A játékkártyák Magyarországon</em> című
              kiállításon ismerkedtem meg Jánoska Antallal,
              akitől megtudtam, milyen értékes darabokkal
              gazdagodott a gyűjteményem. Vételi ajánlatot
              is kaptam rájuk, de úgy döntöttem, inkább
              megtartom őket, és komolyabban is elmélyülök
              a játékkártyák csodálatos világában.
            </p>

            <p className="about-collector-text">
              Ettől kezdve érdeklődésem fokozatosan
              a kártyajátékokról magukra a játékkártyákra
              terelődött. Első ismereteimet Zsoldos Benő{" "}
              <em>A játékkártya és története</em> című könyvéből
              szereztem. Nagyon hasznos olvasmánynak
              bizonyult, és megalapozta további
              érdeklődésemet.
            </p>

            <p className="about-collector-text">
              Az internet megjelenése és elterjedése
              rengeteget segített ebben a hobbiban.
              Szinte kimeríthetetlen információforrássá
              vált, amely nemcsak a kártyák történetének
              megismerésében, hanem a gyűjtemény
              gyarapításában is nagy segítséget jelent.
            </p>

            <p className="about-collector-text">
              Sajnálatos módon más gyűjtői területekhez
              képest a játékkártyák világa még mindig
              meglehetősen feltáratlan. Sok a hiányos
              vagy téves információ, és különösen magyar
              nyelven kevés szakirodalom és ismeretterjesztő
              anyag áll rendelkezésre. A témával foglalkozó
              kiadványok többsége angol vagy német nyelven
              jelenik meg.
            </p>

            <p className="about-collector-text">
              Honlapomnak kettős célja van. Egyrészt
              szeretném bemutatni saját gyűjteményemet,
              másrészt legalább ilyen fontosnak tartom,
              hogy magyar nyelven is minél több ismeretet
              tegyek elérhetővé a játékkártyák világáról.
            </p>

            <p className="about-collector-text">
              Szeretném megismertetni az érdeklődőkkel
              ezt a rendkívül változatos, sokrétű és
              izgalmas területet. Nem titkolt szándékom
              az is, hogy kedvet csináljak másoknak
              a kártyagyűjtéshez. Eredeti tanári
              hivatásomhoz is hűen szeretném a lehető
              legtöbb ismeretet közkinccsé tenni.
            </p>

            <p className="about-collector-text">
              Magyarországon viszonylag kevesen érdeklődnek
              a játékkártyák iránt. Talán ennek is köszönhető,
              hogy a 19. századi magyar kártyafestők
              fennmaradt munkáinak jelentős része külföldre
              került. Meggyőződésem, hogy ezek a darabok
              a magyar kulturális örökség értékes részei.
              Fontos lenne, hogy minél többjük itthon
              maradjon, illetve lehetőség szerint a már
              külföldre került példányok is hazakerüljenek.
            </p>

            <p className="about-collector-text">
              Remélem, hogy a honlap böngészése során
              te is találsz majd érdekes, hasznos vagy
              éppen meglepő információkat, és talán kedvet
              kapsz ahhoz is, hogy még jobban megismerd
              a játékkártyák különleges világát.
            </p>

          </div>

          {/* Kapcsolatfelvétel */}

          <div className="about-collector-actions">

            <Link
              to="/contact"
              className="btn btn-collection about-collector-button"
            >
              Kapcsolatfelvétel
              <span aria-hidden="true">→</span>
            </Link>

          </div>

        </div>

      </div>
    </section>
  );
}

export default AboutCollector;