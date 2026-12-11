# Controlled SDK B fixture: partial migration still calls legacy endpoint
def send_message(client, text):
    response = client.post("/v1/send", json={"text": text})
    response.raise_for_status()
    return response.json()["id"]
