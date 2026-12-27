// a biblioteca voltou para a página inicial: links antigos (library.html?q=…) levam a busca, os filtros e o idioma junto
location.replace('./' + location.search + location.hash);
