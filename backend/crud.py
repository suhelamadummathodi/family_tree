from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, select
import models, schemas

def create_person(db: Session, data: schemas.PersonCreate) -> models.Person:
    p = models.Person(**data.dict())
    db.add(p)
    db.commit()
    db.refresh(p)
    return p

def list_persons(db: Session):
    return db.query(models.Person).order_by(models.Person.id).all()

def get_person(db: Session, person_id: int):
    return db.get(models.Person, person_id)

def update_person(db: Session, person_id: int, data: schemas.PersonUpdate):
    p = get_person(db, person_id)
    if not p: return None
    for k, v in data.dict(exclude_unset=True).items():
        setattr(p, k, v)
    db.add(p)
    db.commit()
    db.refresh(p)
    return p

def delete_person(db: Session, person_id: int):
    p = get_person(db, person_id)
    if not p: return False
    db.delete(p)
    db.commit()
    return True

def create_marriage(db: Session, data: schemas.MarriageCreate) -> models.Marriage:
    m = models.Marriage(
        partner1_id=data.partner1_id,
        partner2_id=data.partner2_id,
        start_date=data.start_date,
        end_date=data.end_date,
        note=data.note,
    )
    db.add(m)
    db.commit()
    db.refresh(m)
    # link children to both parents via marriage table
    for cid in data.child_ids:
        db.add(models.MarriageChild(marriage_id=m.id, child_id=cid))
    db.commit()
    return m

def list_marriages(db: Session):
    return db.query(models.Marriage).order_by(models.Marriage.id).all()

def get_spouses(db: Session, person_id: int):
    q = db.query(models.Person).join(models.Marriage, or_(
        models.Marriage.partner1_id==models.Person.id,
        models.Marriage.partner2_id==models.Person.id
    )).filter(or_(
        models.Marriage.partner1_id==person_id,
        models.Marriage.partner2_id==person_id
    )).filter(models.Person.id != person_id).distinct()
    return q.all()

def build_tree(db: Session, root_id: int):
    root = get_person(db, root_id)
    if not root: return None

    def to_node(p: models.Person):
        name = f"{p.first_name} {p.last_name or ''}".strip()
        spouses = get_spouses(db, p.id)
        # children where this person OR one of their spouses is the primary_parent
        spouse_ids = [s.id for s in spouses]
        parent_ids = [p.id] + spouse_ids

        children = db.query(models.Person).filter(
            models.Person.primary_parent_id.in_(parent_ids)
        ).all()
        return {
            "id": p.id,
            "name": name,
            "photo_url": p.photo_url,
            "spouses": [dict(id=s.id, first_name=s.first_name, last_name=s.last_name, gender=s.gender, photo_url=s.photo_url) for s in spouses],
            "children": [to_node(c) for c in children]
        }
    return to_node(root)