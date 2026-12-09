# Cum lucrăm la ClipClick

Proiectul are un singur om (Enea), care lucrează împreună cu Claude Code sau Codex. Regulile de mai jos există ca `main` să meargă mereu și ca fiecare schimbare să poată fi citită înainte să intre. Agentul citește `CLAUDE.md`, care trimite aici.

## 1. Sarcinile
- Sarcinile mai mari sau amânate stau ca issue-uri pe GitHub, ca să nu se piardă. Cele rămase acum sunt #13–#16.
- Un bug sau o idee găsită pe parcurs devine un issue nou, nu se rezolvă „în treacăt” în alt PR.

## 2. Branch-uri și `main`
- **Nimic direct pe `main`.** Totul intră prin pull request.
- Un branch pe sarcină, pornit din `main`-ul la zi: `feature/<ce-face>`, `fix/<ce-repară>` sau `docs/<ce-schimbă>`.
- Fără PR-uri înlănțuite (un branch pornit din alt branch nemerguit). Dacă e nevoie, vezi capcana despre PR-uri înlănțuite din `CLAUDE.md`.

## 3. Pull request-uri
- **`node --test` trebuie să treacă**, fără argument de folder (vezi `CLAUDE.md`). PR-ul spune câte teste trec.
- **Funcționalitate nouă înseamnă teste noi.** Testele nu apelează niciodată YouTube, Ollama sau Whisper reali: se folosesc uneltele false din `testing/fake-tools.js` și Ollama-ul fals din `test/server.test.js`.
- Descrierea PR-ului: ce face, cum s-a verificat (teste + ce s-a încercat de mână) și ce **nu** s-a verificat. `Closes #<nr>` când rezolvă un issue.
- Enea citește PR-ul și decide merge-ul („Create a merge commit”); branch-ul se șterge după.
- Un PR rezolvă un singur lucru. Dacă iese mare (peste ~400 de rânduri de cod), merită împărțit.

## 4. Decizii
- Deciziile despre produs (cum arată subtitrările, ce se descarcă, ce face AI-ul) sunt în `CLAUDE.md`, la „Decizii”, **cu data și cine a decis** (Enea sau Claude).
- O decizie existentă sau o dependență nouă (pachet npm/pip, serviciu, model) nu se schimbă tacit într-un PR: se întreabă întâi.
- Aplicația rămâne **locală și gratuită**: fără API-uri plătite și fără servicii în cloud.

## 5. Documentația
- **`CLAUDE.md`**: contextul proiectului (decizii, structură, capcane, unde am rămas). Se actualizează în același PR cu sarcina.
- **`docs/jurnal.md`**: o intrare pe sesiune de lucru.
- **Cifrele de referință** din `CLAUDE.md` sunt măsurate pe laptopul lui Enea (i5, fără placă video).
- Codul și mesajele de commit sunt în engleză. Textele din interfață, documentația și discuțiile sunt în română.

## 6. Ce nu se urcă niciodată
- `data/` (proiecte și videouri, pot avea GB), `satisfying/`, `.superpowers/`, fișiere `.env` sau orice parolă/token. Sunt deja în `.gitignore`. Verifică `git status` înainte de commit.
