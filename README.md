# Portfólio de Antônio Meneses

Site estático: HTML, CSS e JavaScript, sem build.

- `index.html`: o topo com o crachá, os projetos, o Sobre e o contato.
- `sopec.html`, `merende.html`, `glukoi.html`: os três casos.
- `en/`: a versão em inglês, com as mesmas quatro páginas. O botão PT/EN no menu leva para a mesma página na outra língua.
- Os textos que o JavaScript mostra (o botão de virar o crachá e o aviso de e-mail copiado) ficam no próprio HTML, nos atributos `data-`, para cada língua ter os seus.
- `assets/js/cracha.js`: o crachá que cai, balança quando é arrastado e vira com um clique.
- Paleta: Merino `#F5EEDD`, Rock Blue `#84B3CE`, Venice Blue `#16587B`. Letras: Bowlby One SC e Inter.
- Os textos dos casos vêm do PDF do portfólio no Figma ("Portfólio: PDF", página "Rascunho: nova estética").

Para ver no computador, na pasta do site:

```bash
python3 -m http.server 4173
# abra http://127.0.0.1:4173
```

Publicado no GitHub Pages: https://antoniomenesesz.github.io
