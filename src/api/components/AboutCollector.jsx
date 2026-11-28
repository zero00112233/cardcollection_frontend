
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

        {/* =====================================
            A gyűjtő portréja
            ===================================== */}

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

          {/* Név és megnevezés */}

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

        {/* =====================================
            Bemutatkozás
            ===================================== */}

        <div className="about-collector-content">

          <span className="about-collector-eyebrow">
            Ismerd meg a gyűjtőt
          </span>

          <h2
            id="about-collector-title"
            className="about-collector-title"
          >
            Egy életre szóló szenvedély
          </h2>

          {/* Díszítő elválasztó */}

          <div
            className="about-collector-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          {/* =====================================
              Bemutatkozó szöveg
              ===================================== */}

          <div className="about-collector-biography">

            <p className="about-collector-text">
              Már gyermekkorom óta különleges helyet
              foglalnak el az életemben a játékkártyák.
              Ami kezdetben egyszerű érdeklődésnek
              indult, az az évek során igazi
              szenvedéllyé vált.
            </p>

            <p className="about-collector-text">
              Mindig is lenyűgözött a kártyák
              sokszínűsége, művészi megjelenése
              és a mögöttük rejlő történelem.
              Egy-egy pakli nemcsak a játék örömét
              hordozza magában, hanem annak a
              korszaknak az emlékeit is, amelyben
              megszületett.
            </p>

            <p className="about-collector-text">
              Az évek során egyre inkább
              elmélyültem a játékkártyák világában.
              A gyűjtés mellett a különböző
              kártyatípusok, gyártók, történelmi
              korszakok és művészeti stílusok
              megismerése is fontossá vált
              számomra.
            </p>

            <p className="about-collector-text">
              Gyűjteményemben különböző országokból
              és korszakokból származó francia,
              magyar és tarokk kártyák kaptak helyet.
              A történelmi darabok mellett a modern
              kiadások is érdekelnek, hiszen ezek
              ugyanúgy részét képezik a játékkártyák
              folyamatosan változó világának.
            </p>

            <p className="about-collector-text">
              Számomra minden egyes pakli különleges.
              Egy új darab felfedezése nemcsak a
              gyűjtemény bővülését jelenti, hanem
              lehetőséget ad arra is, hogy újabb
              történeteket és érdekességeket
              ismerjek meg.
            </p>

            <p className="about-collector-text">
              Ezzel a weboldallal szeretném
              másokkal is megosztani a gyűjtés
              örömét, bemutatni a gyűjteményem
              darabjait, és kapcsolatot teremteni
              a játékkártyák világa iránt
              érdeklődőkkel.
            </p>

            <p className="about-collector-text">
              Bízom benne, hogy a gyűjtemény
              böngészése során minden látogató
              talál valami érdekeset, különlegeset
              vagy éppen egy olyan darabot,
              amely régi emlékeket idéz fel benne.
            </p>

          </div>

          {/* =====================================
              Kapcsolatfelvétel
              ===================================== */}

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
