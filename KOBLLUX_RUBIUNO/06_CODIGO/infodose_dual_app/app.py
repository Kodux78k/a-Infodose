import gradio as gr
import os
import docx
import fitz  # PyMuPDF
from transformers import pipeline
from sentence_transformers import SentenceTransformer, util

# Modelos
modelo_ia = pipeline("text-generation", model="gpt2")  # Pode trocar por outro
modelo_vetorial = SentenceTransformer('all-MiniLM-L6-v2')

# Funções para extrair texto
def extrair_texto_pdf(caminho_pdf):
    texto = ""
    with fitz.open(caminho_pdf) as pdf:
        for pagina in pdf:
            texto += pagina.get_text()
    return texto

def extrair_texto_docx(caminho_docx):
    doc = docx.Document(caminho_docx)
    return "\n".join([par.text for par in doc.paragraphs])

# Função de resposta por demanda
def responder(pergunta):
    pasta = "./Docs"
    textos = []
    for arquivo in os.listdir(pasta):
        caminho = os.path.join(pasta, arquivo)
        if arquivo.endswith(".pdf"):
            textos.append(extrair_texto_pdf(caminho))
        elif arquivo.endswith(".docx"):
            textos.append(extrair_texto_docx(caminho))

    if not textos:
        return "Nenhum documento encontrado."

    vetores = modelo_vetorial.encode(textos, convert_to_tensor=True)
    pergunta_vetor = modelo_vetorial.encode(pergunta, convert_to_tensor=True)
    similaridades = util.cos_sim(pergunta_vetor, vetores)[0]
    top_idx = similaridades.argmax().item()
    contexto = textos[top_idx]

    prompt = f"Contexto: {contexto}\n\nPergunta: {pergunta}\nResposta:"
    resposta = modelo_ia(prompt, max_length=200, do_sample=True)[0]['generated_text']
    return resposta[len(prompt):].strip()

# Gradio UI
iface = gr.Interface(
    fn=responder,
    inputs=gr.Textbox(label="Pergunta"),
    outputs="text",
    title="Infodose Simbólica + LLM",
    description="Responde com base nos seus documentos e completa com IA."
)

iface.launch()
