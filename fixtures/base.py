# Controlled SDK fixture: legacy release
def send_message(client, text):
    return client.post("/v1/send", json={"text": text}).json()["id"]
