from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import crud

router = APIRouter(prefix="/tree", tags=["tree"])

@router.get("/{root_id}")
def get_tree(root_id: int, db: Session = Depends(get_db)):
    data = crud.build_tree(db, root_id)
    if not data:
        raise HTTPException(status_code=404, detail="Root not found")
    return data