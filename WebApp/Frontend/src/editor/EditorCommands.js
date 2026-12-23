/**
 * EditorCommands.js
 * Command Pattern implementations for editor placement, transformation, deletion, and road edits.
 * Ensures all actions are replayable and support execution/undo/redo hooks.
 */

export class PlaceEntityCommand {
  constructor(entity) {
    this.entity = JSON.parse(JSON.stringify(entity));
  }

  execute(context) {
    context.addObject(this.entity);
  }

  undo(context) {
    context.removeObject(this.entity.id);
  }
}

export class TransformEntityCommand {
  constructor(entityId, oldTransform, newTransform) {
    this.entityId = entityId;
    this.oldTransform = JSON.parse(JSON.stringify(oldTransform));
    this.newTransform = JSON.parse(JSON.stringify(newTransform));
  }

  execute(context) {
    context.updateTransform(this.entityId, this.newTransform);
  }

  undo(context) {
    context.updateTransform(this.entityId, this.oldTransform);
  }
}

export class DeleteEntityCommand {
  constructor(entityId, entityAndChildren) {
    this.entityId = entityId;
    this.entityAndChildren = JSON.parse(JSON.stringify(entityAndChildren));
  }

  execute(context) {
    for (const ent of this.entityAndChildren) {
      context.removeObject(ent.id);
    }
  }

  undo(context) {
    for (const ent of this.entityAndChildren) {
      context.addObject(ent);
    }
  }
}

export class PlaceRoadCommand {
  constructor(road) {
    this.road = JSON.parse(JSON.stringify(road));
  }

  execute(context) {
    context.addRoad(this.road);
  }

  undo(context) {
    context.removeRoad(this.road.id);
  }
}

export class DeleteRoadCommand {
  constructor(roadId, roadData) {
    this.roadId = roadId;
    this.roadData = JSON.parse(JSON.stringify(roadData));
  }

  execute(context) {
    context.removeRoad(this.roadId);
  }

  undo(context) {
    context.addRoad(this.roadData);
  }
}

export class TransformRoadCommand {
  constructor(roadId, oldPoints, newPoints) {
    this.roadId = roadId;
    this.oldPoints = JSON.parse(JSON.stringify(oldPoints));
    this.newPoints = JSON.parse(JSON.stringify(newPoints));
  }

  execute(context) {
    context.updateRoadPoints(this.roadId, this.newPoints);
  }

  undo(context) {
    context.updateRoadPoints(this.roadId, this.oldPoints);
  }
}
