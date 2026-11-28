const leitor=document.querySelector('#leitor');
document.querySelector('#expandir').onclick=()=>leitor.dataset.full='true';
document.querySelector('#voltar').onclick=()=>{if(leitor.dataset.full==='true')delete leitor.dataset.full;else location.href='../workspace/index.html';};
document.addEventListener('keydown',e=>{if(e.key==='Escape')delete leitor.dataset.full;});
const form=document.querySelector('#buscar'),results=document.querySelector('#resultados'),notice=document.querySelector('#aviso');
let search;
form.onsubmit=async event=>{
  event.preventDefault();search?.abort();search=new AbortController();
  const query=form.querySelector('input').value.trim();if(!query)return;
  results.replaceChildren();notice.textContent='Buscando…';
  const external=document.createElement('a');external.href='https://books.google.com/books?q='+encodeURIComponent(query);external.target='_blank';external.rel='noopener';external.textContent='Consultar no Google Books';results.append(external);
  try{
    const response=await fetch('https://www.googleapis.com/books/v1/volumes?maxResults=12&q='+encodeURIComponent(query),{signal:search.signal});
    if(!response.ok)throw Error();
    const data=await response.json();notice.textContent=(data.items||[]).length+' resultados';
    for(const book of data.items||[]){
      const info=book.volumeInfo||{}, row=document.createElement('p');row.textContent=[info.title,(info.authors||[]).join(', ')].filter(Boolean).join(' · ');
      if(book.accessInfo?.embeddable){const button=document.createElement('button');button.textContent='Abrir prévia';button.onclick=()=>{leitor.querySelector('iframe').src='https://books.google.com/books?id='+encodeURIComponent(book.id)+'&output=embed';leitor.scrollIntoView();};row.append(button);}
      const url=new URL('https://books.google.com/books');url.searchParams.set('id',book.id);
      const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent='Ficha do livro';row.append(a);results.append(row);
    }
  }catch(e){if(e.name!=='AbortError')notice.textContent='Busca indisponível. Use a consulta direta abaixo.';}
};
