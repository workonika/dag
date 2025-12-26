# Что такое react-component-dag
жываыва

## Нет нужного функционала? 
Не стесняйтесь - смело пишите. Принимаются все пожелания. Вообще все! Проект делается для тебя в первую очередь! Но более правильно для Вас, как единственное число. 

## Интересно поучаствовать в развитии? 
Только за!

Планы развития следующие: 
- Цель: сделать полезный и многофункциональный инструмент для выполнения работы. Это не ещё один, это свой, новый, наш Сберовский и здоровский. 
- Какие идеи можно реализовать. Абсолютно любые. Ну раз вам понадобился функционал, значит он же зачем-то нужен. А почему бы не реализовать и не дать это другим? 
Ведь про вашу идею может просто никто не знать и не догадывать до того, что так можно было. 

Какие инструменты использовать? 
Любые желаемые и ИИ 

## Автор
Кузьмин Антон Геннадьевич, 

## Требования
ссылка на конфлюенс, где перечислены требования 

## Структура проекта

react-component-dag/
  package.json
  tsconfig.json

  src/
    index.ts
    cli.ts
    visualizeCli.ts

  viewer/
    index.html
    utils.js
    layout.js
    interactions.js
    search.js
    exporter.js
    main.js
    i18n.js
    language.json

  scripts/
    copyViewer.js

## 
Here is the final, production-ready, fully recursive React Components DAG Builder with:

✔ React JSX component discovery

✔ RouterProvider router={routes}

✔ createBrowserRouter() full recursive traversal

✔ React-component detection (multiple patterns)

✔ Recursive traversal of rendered components

✔ Assets extraction: styles, images, icons, selectors, other

✔ Library components detection (isLibrary: true)

✔ Correct deps renamed to children

✔ id renamed to name

✔ Components imported from libraries are included but not traversed

✔ Fully recursive, stops only on leaf components

✔ Works for .js, .jsx, .ts, .tsx

This is the final version of src/index.ts


You now have a fully recursive, Router-aware, asset-classified React Component Graph Builder.

This code:

✔ Follows <RouterProvider router={routes} />
✔ Parses route trees recursively
✔ Finds all element: <Comp />
✔ Follows imports to component modules
✔ Parses JSX for nested components
✔ Categorizes ALL other imports into assets
✔ Handles library components correctly
✔ Builds a clean component DAG
✔ Produces EXACT output format you wanted