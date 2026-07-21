export const initialTableState = {
  rowsById: {},
  order: [],
  edits: {},        
  undoStacks: {},  
  sort: [],  
  filters: {},        
  page: 0,
  pageSize: 50,
  viewMode: 'virtual'
};

export function buildInitialState(rows) {
  const rowsById = {};
  const order = [];
  for (const row of rows) {
    rowsById[row.id] = row;
    order.push(row.id);
  }
  return { ...initialTableState, rowsById, order };
}

function coerceValue(type, raw) {
  if (type === 'number') {
    const n = Number(raw);
    return Number.isNaN(n) ? 0 : n;
  }
  return raw;
}

export function tableReducer(state, action) {
  switch (action.type) {
    case 'EDIT_START': {
      const { id } = action;
      if (state.edits[id]) return state;
      return {
        ...state,
        edits: { ...state.edits, [id]: { ...state.rowsById[id] } }
      };
    }

    case 'EDIT_CHANGE': {
      const { id, key, value, fieldType } = action;
      const draft = state.edits[id];
      if (!draft) return state;
      return {
        ...state,
        edits: {
          ...state.edits,
          [id]: { ...draft, [key]: coerceValue(fieldType, value) }
        }
      };
    }

    case 'EDIT_SAVE': {
      const { id } = action;
      const draft = state.edits[id];
      if (!draft) return state;
      const previous = state.rowsById[id];
      const nextEdits = { ...state.edits };
      delete nextEdits[id];
      return {
        ...state,
        rowsById: { ...state.rowsById, [id]: draft },
        edits: nextEdits,
        undoStacks: {
          ...state.undoStacks,
          [id]: [...(state.undoStacks[id] || []), previous]
        }
      };
    }

    case 'EDIT_CANCEL': {
      const { id } = action;
      if (!state.edits[id]) return state;
      const nextEdits = { ...state.edits };
      delete nextEdits[id];
      return { ...state, edits: nextEdits };
    }

    case 'UNDO': {
      const { id } = action;
      const stack = state.undoStacks[id];
      if (!stack || stack.length === 0) return state;
      const nextStack = stack.slice(0, -1);
      const restored = stack[stack.length - 1];
      const nextUndoStacks = { ...state.undoStacks };
      if (nextStack.length === 0) {
        delete nextUndoStacks[id];
      } else {
        nextUndoStacks[id] = nextStack;
      }
      return {
        ...state,
        rowsById: { ...state.rowsById, [id]: restored },
        undoStacks: nextUndoStacks
      };
    }

    case 'SET_SORT': {
      const { key, multi } = action;
      let sort = [...state.sort];
      const existingIdx = sort.findIndex((s) => s.key === key);

      if (!multi) {
        if (existingIdx === 0 && sort.length === 1) {
          const dir = sort[0].direction;
          if (dir === 'asc') sort = [{ key, direction: 'desc' }];
          else sort = [];
        } else {
          sort = [{ key, direction: 'asc' }];
        }
      } else if (existingIdx === -1) {
        sort.push({ key, direction: 'asc' });
      } else {
        const dir = sort[existingIdx].direction;
        if (dir === 'asc') {
          sort[existingIdx] = { key, direction: 'desc' };
        } else {
          sort.splice(existingIdx, 1);
        }
      }
      return { ...state, sort, page: 0 };
    }

    case 'SET_FILTER': {
      const { key, value } = action;
      const filters = { ...state.filters };
      if (value === '' || value == null) {
        delete filters[key];
      } else {
        filters[key] = value;
      }
      return { ...state, filters, page: 0 };
    }

    case 'CLEAR_FILTERS':
      return { ...state, filters: {}, page: 0 };

    case 'SET_PAGE':
      return { ...state, page: action.page };

    case 'SET_PAGE_SIZE':
      return { ...state, pageSize: action.pageSize, page: 0 };

    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.mode, page: 0 };

    default:
      return state;
  }
}
