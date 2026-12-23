/**
 * EditorHistory.js
 * Tracks undo/redo stacks of executed commands.
 */

export class EditorHistory {
  constructor() {
    this.undoStack = [];
    this.redoStack = [];
  }

  /**
   * Pushes a command to history and executes it.
   */
  pushAndExecute(command, context) {
    command.execute(context);
    this.undoStack.push(command);
    this.redoStack = []; // Reset redo on fresh action
  }

  undo(context) {
    if (this.undoStack.length === 0) return;
    const command = this.undoStack.pop();
    command.undo(context);
    this.redoStack.push(command);
  }

  redo(context) {
    if (this.redoStack.length === 0) return;
    const command = this.redoStack.pop();
    command.execute(context);
    this.undoStack.push(command);
  }

  clear() {
    this.undoStack = [];
    this.redoStack = [];
  }
}

export default EditorHistory;
