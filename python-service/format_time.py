import pytz  # Biblioteca para manipulação de fusos horários
from datetime import datetime

def get_current_time_brt():
    # Definir o fuso horário de Brasília (BRT - UTC-3)
    brasil_tz = pytz.timezone('America/Sao_Paulo')  
    # Obtém a hora local no fuso horário de Brasília
    local_time = datetime.now(brasil_tz)
    return local_time