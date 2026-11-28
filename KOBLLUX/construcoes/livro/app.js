const leitor=document.querySelector('#leitor');
document.querySelector('#expandir').onclick=()=>leitor.dataset.full='true';
document.querySelector('#voltar').onclick=()=>{if(leitor.dataset.full==='true')delete leitor.dataset.full;else location.href='../workspace/index.html';};
document.addEventListener('keydown',e=>{if(e.key==='Escape')delete leitor.dataset.full;});
