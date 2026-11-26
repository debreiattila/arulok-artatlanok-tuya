ÁRULÓK ÉS ÁRTATLANOK – TUYA ONLINE HÁTTÉRSZERVER

Ez a projekt egy kis Node.js háttérszerver. A tablet az alkalmazásból ide küld egy előre megadott gombnevet, a szerver pedig a Tuya Cloud API-n keresztül továbbítja a megtanított infravörös kódot.

FONTOS BIZTONSÁGI SZABÁLYOK
- A TUYA_ACCESS_SECRET soha ne kerüljön a HTML-fájlba vagy a tablet böngészőjébe.
- A .env fájlt ne töltsd fel nyilvános GitHub-tárolóba.
- A tárhelyszolgáltatónál a titkos adatokat Environment Variables / Secrets mezőben kell megadni.
- Ez az első szerverváz: a végleges infrakódokat és a tablet HTML-integrációját még hozzá kell illeszteni és tesztelni.

HELYI TESZT (csak előkészítéshez)
1. Telepítsd a Node.js 20 vagy újabb verzióját.
2. A mappában futtasd: npm install
3. Másold le a .env.example fájlt .env néven, és töltsd ki a szükséges adatokat.
4. Futtasd: npm start
5. Böngészőben ellenőrizd: http://localhost:3000/health

A játék helyszínén nem kell laptop: a kész szerver online tárhelyen fut majd.
