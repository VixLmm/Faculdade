# Aurora Estética — site institucional

Site estático em HTML, CSS e JavaScript, com Bootstrap 5.3 e Tailwind CSS 3 via CDN.

## Estrutura

```
aurora-estetica/
├── index.html          Início: hero, benefícios, destaques, como funciona, depoimentos, FAQ, CTA
├── tratamentos.html    9 tratamentos com filtro (facial/corporal) e modal de detalhes
├── sobre.html          História, missão/visão/valores, equipe e estrutura
├── contato.html        Formulário com validação + endereço, telefone e horários
├── css/style.css       Tokens da marca, tema do Bootstrap, header, animações
└── js/
    ├── tailwind-config.js   Configuração do Tailwind (prefixo tw-, sem preflight)
    └── main.js              Interações em JS puro
```

## Quem faz o quê

- **Bootstrap:** grid (container/row/col), navbar colapsável, carrossel, accordion, modal, campos e validação de formulário, reset base (Reboot).
- **Tailwind (`tw-`):** espaçamentos, tipografia, cores, raios, sombras, flex interno dos componentes, botões e estados hover.
- **style.css:** variáveis da marca, cores dos componentes Bootstrap, header ao rolar, animações e botão "voltar ao topo".

Nenhum elemento recebe classes dos dois frameworks para a mesma propriedade.

## Como abrir

Dê dois cliques em `index.html`. É preciso estar conectado à internet, porque Bootstrap, Tailwind, fontes e imagens vêm de CDN.

## Antes de publicar

- Trocar nome, endereço, telefone, e-mail, WhatsApp, Instagram e o registro da responsável técnica (todos fictícios).
- Trocar as imagens de placehold.co por fotos reais, mantendo `width`, `height` e `alt`.
- Conferir números do hero (12 anos, +8 mil, 4,9) e depoimentos: são ilustrativos.
- Verificar as regras de publicidade do conselho de cada profissional (CFM, CFBM, COFFITO) para depoimentos, promessas de resultado e uso de imagens.
- O formulário não envia nada: é preciso ligá-lo a um backend ou serviço de formulários.
- Para produção, compilar o Tailwind (CLI) em vez de usar o Play CDN.
