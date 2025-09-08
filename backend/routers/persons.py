from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from typing import List
import os, shutil, uuid

from database import get_db
import crud, schemas, models

router = APIRouter(prefix="/persons", tags=["persons"])

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/", response_model=schemas.PersonOut)
def create_person(data: schemas.PersonCreate, db: Session = Depends(get_db)):
    return crud.create_person(db, data)

@router.get("/", response_model=List[schemas.PersonOut])
def list_people(db: Session = Depends(get_db)):
    return crud.list_persons(db)

@router.get("/{person_id}", response_model=schemas.PersonOut)
def get_person(person_id: int, db: Session = Depends(get_db)):
    p = crud.get_person(db, person_id)
    print(p)
    if not p:
        raise HTTPException(status_code=404, detail="Person not found")
    return p

@router.put("/{person_id}", response_model=schemas.PersonOut)
def update_person(person_id: int, data: schemas.PersonUpdate, db: Session = Depends(get_db)):
    p = crud.update_person(db, person_id, data)
    if not p:
        raise HTTPException(status_code=404, detail="Person not found")
    return p

@router.delete("/{person_id}")
def delete_person(person_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_person(db, person_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Person not found")
    return {"ok": True}

@router.post("/{person_id}/photo", response_model=schemas.PersonOut)
def upload_photo(person_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    p = crud.get_person(db, person_id)
    if not p:
        raise HTTPException(status_code=404, detail="Person not found")

    ext = os.path.splitext(file.filename)[1] or ".jpg"
    fname = f"{uuid.uuid4().hex}{ext}"
    path = os.path.join(UPLOAD_DIR, fname)
    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    public_path = f"/static/{fname}"
    p = crud.update_person(db, person_id, schemas.PersonUpdate(photo_url=public_path))
    return p