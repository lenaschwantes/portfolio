// a biblioteca mora em library.html: links antigos com busca, categoria, salvos ou item aberto (./?q=…) vão para lá
if (/[?&](q|type|cat|sec|sub|sort|pick|fav|list|lang|lic|st|status|open|tool|repo)=/.test(location.search))
  location.replace('library.html' + location.search);
