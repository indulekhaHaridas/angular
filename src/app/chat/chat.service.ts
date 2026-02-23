import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';

export interface CurrentUser { id: string; name: string; role: 'user' | 'admin'; }
export interface ChatGroup { id: string; name: string; members: string[]; }
export interface ChatMessage { id?: string; from: string; to?: string; groupId?: string; text?: string; file?: string; fileName?: string;ts?: number; }

@Injectable({ providedIn: 'root' })
export class ChatService {
  public currentUser?: CurrentUser;
  private socket: Socket;

  private privateMessagesSubject = new Subject<ChatMessage>();
  private groupMessagesSubject = new Subject<ChatMessage>();
  private groupsSubject = new BehaviorSubject<ChatGroup[]>([]);
  private usersSubject = new BehaviorSubject<CurrentUser[]>([]);

  constructor() {
    this.socket = io('http://localhost:3000', { autoConnect: true });

    this.socket.on('private-message', (msg: ChatMessage) => this.privateMessagesSubject.next(msg));
    this.socket.on('group-message', (msg: ChatMessage) => this.groupMessagesSubject.next(msg));
    this.socket.on('new-group', (group: ChatGroup) => {
      const current = this.groupsSubject.value;
      if (!current.find(g => g.id === group.id)) {
        this.groupsSubject.next([...current, group]);
      }
    });

    this.usersSubject.next([
      { id: '1', name: 'Alice', role: 'user' },
      { id: '2', name: 'Bob', role: 'user' },
      { id: '3', name: 'Charlie', role: 'user' }
    ]);
  }

  setCurrentUser(user: CurrentUser) {
    this.currentUser = user;
    this.socket.emit('join-private', user.id);
  }

  getUsers() { return this.usersSubject.asObservable(); }
  getGroups() { return this.groupsSubject.asObservable(); }
  get privateMessages$() { return this.privateMessagesSubject.asObservable(); }
  get groupMessages$() { return this.groupMessagesSubject.asObservable(); }

  sendPrivate(to: string, msg: ChatMessage) {
    if (!this.currentUser) return;
    this.socket.emit('private-message', { ...msg, to, from: this.currentUser.id });
  }

  sendGroup(groupId: string, msg: ChatMessage) {
    if (!this.currentUser) return;
    this.socket.emit('group-message', { ...msg, groupId, from: this.currentUser.id });
  }

  createGroup(name: string, members: string[]) {
    const newGroup = { id: 'grp-' + Date.now(), name, members };
    this.socket.emit('create-group', newGroup); 
    this.joinGroupRoom(newGroup.id);
  }

  joinGroupRoom(groupId: string) {
    this.socket.emit('join-group', groupId);
  }
}