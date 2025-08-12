/**
 * ==================================
 * Stack Data Structure Class
 * ==================================
 */
class Stack {
    constructor() { this.items = []; }
    push(element) { this.items.push(element); }
    pop() { return this.isEmpty() ? null : this.items.pop(); }
    peek() { return this.isEmpty() ? null : this.items[this.items.length - 1]; }
    isEmpty() { return this.items.length === 0; }
    getSnapshot() { return [...this.items]; }
}

/**
 * ==================================
 * Queue Data Structure Class
 * ==================================
 */
class Queue {
    constructor() { this.items = []; }
    enqueue(element) { this.items.push(element); }
    dequeue() { return this.isEmpty() ? null : this.items.shift(); }
    front() { return this.isEmpty() ? null : this.items[0]; }
    isEmpty() { return this.items.length === 0; }
    getSnapshot() { return [...this.items]; }
}

/**
 * ==================================
 * Linked List Data Structure Classes
 * ==================================
 */
class ListNode {
    constructor(value, next = null) {
        this.value = value;
        this.next = next;
    }
}

class LinkedList {
    constructor() {
        this.head = null;
        this.size = 0;
    }

    append(value) {
        const newNode = new ListNode(value);
        if (!this.head) {
            this.head = newNode;
        } else {
            let current = this.head;
            while (current.next) {
                current = current.next;
            }
            current.next = newNode;
        }
        this.size++;
    }
    
    insertAt(value, index) {
        if (index < 0 || index > this.size) return;
        const newNode = new ListNode(value);
        if (index === 0) {
            newNode.next = this.head;
            this.head = newNode;
        } else {
            let current = this.head;
            let prev = null;
            let i = 0;
            while (i++ < index) {
                prev = current;
                current = current.next;
            }
            prev.next = newNode;
            newNode.next = current;
        }
        this.size++;
    }

    remove(value) {
        if (!this.head) return false;
        if (this.head.value === value) {
            this.head = this.head.next;
            this.size--;
            return true;
        }
        let current = this.head;
        while (current.next && current.next.value !== value) {
            current = current.next;
        }
        if (current.next) {
            current.next = current.next.next;
            this.size--;
            return true;
        }
        return false;
    }

    search(value) {
        let current = this.head;
        let index = 0;
        while (current) {
            if (current.value === value) {
                return index;
            }
            current = current.next;
            index++;
        }
        return -1;
    }

    getSnapshot() {
        const result = [];
        let current = this.head;
        while (current) {
            result.push(current.value);
            current = current.next;
        }
        return result;
    }
}

/**
 * ==================================
 * Tree Data Structure Classes
 * ==================================
 */
class TreeNode {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
    }
}

class BinarySearchTree {
    constructor() {
        this.root = null;
    }

    insert(value) {
        const newNode = new TreeNode(value);
        if (!this.root) {
            this.root = newNode;
        } else {
            this._insertNode(this.root, newNode);
        }
    }

    _insertNode(node, newNode) {
        if (newNode.value < node.value) {
            if (!node.left) node.left = newNode;
            else this._insertNode(node.left, newNode);
        } else if (newNode.value > node.value) {
            if (!node.right) node.right = newNode;
            else this._insertNode(node.right, newNode);
        }
    }

    search(value) {
        return this._searchNode(this.root, value);
    }

    _searchNode(node, value) {
        if (!node) return null;
        if (value < node.value) return this._searchNode(node.left, value);
        else if (value > node.value) return this._searchNode(node.right, value);
        else return node;
    }

    remove(value) {
        this.root = this._removeNode(this.root, value);
    }

    _removeNode(node, value) {
        if (!node) return null;

        if (value < node.value) {
            node.left = this._removeNode(node.left, value);
            return node;
        } else if (value > node.value) {
            node.right = this._removeNode(node.right, value);
            return node;
        } else {
            if (!node.left && !node.right) return null;
            if (!node.left) return node.right;
            if (!node.right) return node.left;

            let temp = this._findMinNode(node.right);
            node.value = temp.value;
            node.right = this._removeNode(node.right, temp.value);
            return node;
        }
    }
    
    _findMinNode(node) {
        while (node.left) {
            node = node.left;
        }
        return node;
    }

    getSnapshot() {
        const result = [];
        this._inOrder(this.root, result);
        return result;
    }

    _inOrder(node, result) {
        if (node) {
            this._inOrder(node.left, result);
            result.push(node.value);
            this._inOrder(node.right, result);
        }
    }
}
