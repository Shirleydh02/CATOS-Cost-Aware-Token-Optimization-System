from pydantic import BaseModel


class RequestCreate(BaseModel):
    prompt: str


class RequestResponse(BaseModel):
    id: int
    user_id: int
    prompt: str
    scheduling_decision: str
    status: str
    priority: int

    class Config:
        from_attributes = True