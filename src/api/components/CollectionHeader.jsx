
import React, { useContext } from "react";
import { ApiContext } from "../Context/apiContext";
import "./CollectionHeader.css";

function CollectionHeader() {

  const { CardList } = useContext(ApiContext);

  const cardList = Array.isArray(CardList)
    ? CardList
    : [];

  const totalDecks = cardList.length;

  return (
    <section
      className="collection-header"
      aria-labelledby="collection-header-title"
    >

      <div className="collection-header-container">

        <h1
          id="collection-header-title"
          className="collection-header-title"
        >
          A gyűjtemény
        </h1>

        {totalDecks > 0 && (
          <div className="collection-header-count">

            <span
              className="collection-header-count-symbol"
              aria-hidden="true"
            >
              ♠
            </span>

            <span>
              <strong>{totalDecks}</strong>
              {" "}kártyapakli
            </span>

          </div>
        )}

      </div>

    </section>
  );
}

export default CollectionHeader;
