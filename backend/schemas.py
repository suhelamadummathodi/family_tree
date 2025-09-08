from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date

class SpouseOut(BaseModel):
    id: int
    first_name: str
    last_name: Optional[str] = None
    start_date: Optional[date] = None

    class Config:
        from_attributes = True

class PersonBase(BaseModel):
    first_name: str
    last_name: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[date] = None
    death_date: Optional[date] = None
    bio: Optional[str] = None
    primary_parent_id: Optional[int] = None

class PersonCreate(PersonBase):
    pass

class PersonUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[date] = None
    death_date: Optional[date] = None
    bio: Optional[str] = None
    primary_parent_id: Optional[int] = None
    photo_url: Optional[str] = None

class PersonOut(PersonBase):
    id: int
    photo_url: Optional[str] = None
    spouses: List[SpouseOut] = []
    class Config:
        from_attributes = True


class MarriageBase(BaseModel):
    partner1_id: int
    partner2_id: int
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    note: Optional[str] = None

class MarriageCreate(MarriageBase):
    child_ids: List[int] = []  # optional: associate kids

class MarriageOut(MarriageBase):
    id: int
    class Config:
        from_attributes = True

class TreeNode(BaseModel):
    id: int
    name: str
    photo_url: Optional[str] = None
    spouses: List[PersonOut] = []
    children: List["TreeNode"] = []

TreeNode.model_rebuild()