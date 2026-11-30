document.addEventListener("DOMContentLoaded", function () {
  let visszaszamlaloInterval;

  const celNevElem = document.getElementById("cel-nev");
  const idozitoKijelzo = document.getElementById("idozito-kijelzo");
  const inputHonap = document.getElementById("input-honap");
  const inputNap = document.getElementById("input-nap");
  const inditasGomb = document.getElementById("gomb-inditas");
  const unnepek = document.querySelectorAll(".unnep");

  function isSzokoev(ev) {
    return (ev % 4 === 0 && ev % 100 !== 0) || ev % 400 === 0;
  }

  function getMaxNapok(ev, honap) {
    if ([4, 6, 9, 11].includes(honap)) return 30;
    if (honap === 2) return isSzokoev(ev) ? 29 : 28;
    return 31;
  }

  function visszaszamlaloInditasa(honap, nap, nev) {
    clearInterval(visszaszamlaloInterval);
    if (celNevElem) celNevElem.textContent = nev;

    function frissitKijelzo() {
      const most = new Date();
      let celEvo = most.getFullYear();
      let celDatum;

      if (honap === 2 && nap === 29) {
        while (true) {
          if (isSzokoev(celEvo)) {
            const tesztDatum = new Date(celEvo, 1, 29, 0, 0, 0);
            if (tesztDatum > most) {
              celDatum = tesztDatum;
              break;
            }
          }
          celEvo++;
        }
      } else {
        celDatum = new Date(celEvo, honap - 1, nap, 0, 0, 0);
        if (celDatum < most) {
          celEvo++;
          celDatum = new Date(celEvo, honap - 1, nap, 0, 0, 0);
        }
      }

      const kulonbsegMs = celDatum - most;

      if (kulonbsegMs <= 0) {
        if (idozitoKijelzo) idozitoKijelzo.textContent = "Elérkezett a megadott dátum!";
        clearInterval(visszaszamlaloInterval);
        return;
      }

      let evek = celDatum.getFullYear() - most.getFullYear();
      let honapok = celDatum.getMonth() - most.getMonth();

      if (honapok < 0) {
        evek--;
        honapok += 12;
      }

      let ideiglenesDatum = new Date(
        most.getFullYear() + evek,
        most.getMonth() + honapok,
        most.getDate(),
        most.getHours(),
        most.getMinutes(),
        most.getSeconds()
      );

      if (ideiglenesDatum > celDatum) {
        honapok--;
        if (honapok < 0) {
          honapok += 12;
          evek--;
        }
        ideiglenesDatum = new Date(
          most.getFullYear() + evek,
          most.getMonth() + honapok,
          most.getDate(),
          most.getHours(),
          most.getMinutes(),
          most.getSeconds()
        );
      }

      let maradekMs = celDatum - ideiglenesDatum;

      const osszesMaradekNap = Math.floor(maradekMs / (1000 * 60 * 60 * 24));
      const hetek = Math.floor(osszesMaradekNap / 7);
      const napok = osszesMaradekNap % 7;

      const orak = Math.floor(
        (maradekMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const percek = Math.floor((maradekMs % (1000 * 60 * 60)) / (1000 * 60));
      const masodpercek = Math.floor((maradekMs % (1000 * 60)) / 1000);

      let elemek = [];
      if (evek > 0) elemek.push(`${evek} év`);
      elemek.push(
        `${honapok} hónap`,
        `${hetek} hét`,
        `${napok} nap`,
        `${orak} óra`,
        `${percek} perc`,
        `${masodpercek} másodperc`
      );

      if (idozitoKijelzo) idozitoKijelzo.textContent = elemek.join(", ");
    }

    frissitKijelzo();
    visszaszamlaloInterval = setInterval(frissitKijelzo, 1000);
  }

  if (inditasGomb) {
    inditasGomb.addEventListener("click", function () {
      const honap = parseInt(inputHonap.value);
      const nap = parseInt(inputNap.value);
      const aktualisEv = new Date().getFullYear();

      if (isNaN(honap) || isNaN(nap) || honap < 1 || honap > 12 || nap < 1) {
        alert("Kérjük, érvényes hónapot (1-12) és napot adjon meg!");
        return;
      }

      document.body.removeAttribute("data-theme");

      if (honap === 2 && nap === 29) {
        visszaszamlaloInditasa(2, 29, "Szökőnap (Február 29.)");
        return;
      }

      const maxNap = getMaxNapok(aktualisEv, honap);
      if (nap > maxNap) {
        alert(`A(z) ${honap}. hónapban a napok száma maximum ${maxNap} lehet!`);
        return;
      }

      const nev = `Egyéni dátum (${honap}. ${nap}.)`;
      visszaszamlaloInditasa(honap, nap, nev);
    });
  }

  unnepek.forEach((unnep) => {
    unnep.addEventListener("click", function (esemeny) {
      if (esemeny.target.tagName === "A") return;

      const honap = parseInt(this.getAttribute("data-honap"));
      const nap = parseInt(this.getAttribute("data-nap"));
      const nev = this.getAttribute("data-nev");

      document.body.setAttribute("data-theme", nev);

      if (inputHonap) inputHonap.value = honap;
      if (inputNap) inputNap.value = nap;

      visszaszamlaloInditasa(honap, nap, nev);
    });
  });
});