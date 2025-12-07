import schedule
import time
import logging
from search import buscar_dados_clima, extrair_informacoes_clima
from insights import gerar_insight_local
from rabbitmq import enviar_para_rabbitmq


logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def tarefa_principal():
    
    logger.info("Buscando dados climáticos...")
    dados_clima = buscar_dados_clima()
    dados_formatados = extrair_informacoes_clima(dados_clima)

    if dados_formatados:
        
        dados_formatados["insight"] = gerar_insight_local(dados_formatados)

        sucesso = enviar_para_rabbitmq(dados_formatados)
        if sucesso:
            logger.info("Dados enviados.")
        else:
            logger.error("Falha ao enviar dados.")


schedule.every(1).hours.do(tarefa_principal)

if __name__ == "__main__":
    logger.info("Iniciando o serviço de coleta de dados climáticos...")
    tarefa_principal()  
    while True:
        schedule.run_pending()
        time.sleep(1)