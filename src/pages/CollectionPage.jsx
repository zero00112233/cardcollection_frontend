
import React from "react";

import CollectionHeader from "../api/components/CollectionHeader";
import CardAlbum from "../api/components/CardAlbum";

function CollectionPage() {
  return (
    <main className="collection-page">

      {/* Gyűjteményoldal fejléce */}

      <CollectionHeader />

      {/* Szűrők és kártyapaklik */}

      <CardAlbum />

    </main>
  );
}

export default CollectionPage;
