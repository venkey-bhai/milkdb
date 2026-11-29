# from fastapi import APIRouter, WebSocket

# router = APIRouter()


# @router.websocket("/ws")
# async def websocket_endpoint(websocket: WebSocket):

#     await websocket.accept()

#     while True:

#         data = await websocket.receive_text()

#         print(data)

#         await websocket.send_text(f"You sent: {data}")

from fastapi import APIRouter, WebSocket

router = APIRouter()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    try:
        while True:
            data = await websocket.receive_text()
            await websocket.send_text(f"Message received: {data}")
            print(f"Received message: {data}")

    except Exception:
        pass