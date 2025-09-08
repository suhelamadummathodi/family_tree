from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import crud, schemas

router = APIRouter(prefix="/marriages", tags=["marriages"])

@router.post("/", response_model=schemas.MarriageOut)
def create_marriage(data: schemas.MarriageCreate, db: Session = Depends(get_db)):
    return crud.create_marriage(db, data)

@router.get("/", response_model=List[schemas.MarriageOut])
def list_marriages(db: Session = Depends(get_db)):
    return crud.list_marriages(db)