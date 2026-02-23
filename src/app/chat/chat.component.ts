import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe, SlicePipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';

import { ChatService, ChatGroup, ChatMessage } from './chat.service';
import { AuthService } from '../core/auth/auth.service';
import { CreateGroupDialogComponent } from './create-group-dialog.component';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./chat.component.css'],
  standalone: true,
  imports: [
    DatePipe, CommonModule, FormsModule,
    MatListModule, MatButtonModule, MatIconModule,
    MatTabsModule, MatInputModule, MatCardModule,
    MatCheckboxModule, MatFormFieldModule, MatSnackBarModule
  ]
})
export class ChatComponent implements OnInit, OnDestroy {
  tabIndex = 0;
  groups: ChatGroup[] = [];
  users: any[] = [];
  selectedUserId?: string;
  selectedGroupId?: string;
  privateMessages: ChatMessage[] = [];
  groupMessages: ChatMessage[] = [];
  unreadPrivate: Record<string, number> = {};
  unreadGroup: Record<string, number> = {};
  text = '';
  fileData?: string;
  fileName?: string;
  private subs: Subscription[] = [];

  constructor(
    public chatService: ChatService,
    public authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    const session = this.authService.getCurrentUser();
    if (session) {
      this.chatService.setCurrentUser({
        id: session.id,
        name: session.name,
        role: session.role
      });
    }

    this.subs.push(this.chatService.getUsers().subscribe(u => this.users = u));
    this.subs.push(this.chatService.getGroups().subscribe(g => this.groups = g));
    this.setupListeners();
  }

  setupListeners() {
    this.subs.push(this.chatService.privateMessages$.subscribe(msg => {
      const me = this.chatService.currentUser?.id;
      const other = msg.from === me ? msg.to : msg.from;
      if (this.selectedUserId === other) {
        this.privateMessages = [...this.privateMessages, msg];
      } else if (msg.from !== me && other) {
        this.unreadPrivate[other] = (this.unreadPrivate[other] || 0) + 1;
      }
    }));

    this.subs.push(this.chatService.groupMessages$.subscribe(msg => {
      if (this.selectedGroupId === msg.groupId) {
        this.groupMessages = [...this.groupMessages, msg];
      } else if (msg.groupId && msg.from !== this.chatService.currentUser?.id) {
        this.unreadGroup[msg.groupId] = (this.unreadGroup[msg.groupId] || 0) + 1;
      }
    }));
  }
  downloadFile(base64Data: string, fileName?: string) {
    const link = document.createElement('a');
    link.href = base64Data;
    link.download = fileName || 'download';
    link.click();
  }


  send() {
    if (!this.text.trim() && !this.fileData) return;
    const me = this.chatService.currentUser;

    if (!me) {
      this.snackBar.open("Error: No authentication session found. Please re-login.", "OK");
      return;
    }

    const message: ChatMessage = {
      from: me.id,
      text: this.text,
      file: this.fileData,
      fileName: this.fileName,
      ts: Date.now()
    };

    if (this.selectedUserId && this.tabIndex === 0) {
      message.to = this.selectedUserId;
      this.chatService.sendPrivate(this.selectedUserId, message);
    } else if (this.selectedGroupId && this.tabIndex === 1) {
      message.groupId = this.selectedGroupId;
      this.chatService.sendGroup(this.selectedGroupId, message);
    }

    this.text = '';
    this.fileData = undefined;
    this.fileName = undefined;
  }

  selectUser(user: any) {
    this.tabIndex = 0;
    this.selectedUserId = user.id;
    this.selectedGroupId = undefined;
    this.unreadPrivate[user.id] = 0;
    this.privateMessages = [];
  }

  selectGroup(groupId: string) {
    this.tabIndex = 1;
    this.selectedGroupId = groupId;
    this.selectedUserId = undefined;
    this.unreadGroup[groupId] = 0;
    this.groupMessages = [];
    this.chatService.joinGroupRoom(groupId);
  }

  getUserName(id: string) { return this.users.find(u => u.id === id)?.name || 'Unknown'; }
  isImage(f: string) { return /\.(jpeg|jpg|gif|png|webp)$/i.test(f); }
  trackByMsg(index: number, item: ChatMessage) {
    return item.id || item.ts; // Unique identifier
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const f = input.files[0];
      const r = new FileReader();
      r.onload = () => { this.fileData = r.result as string; this.fileName = f.name; };
      r.readAsDataURL(f);
    }
  }

  createGroup() {
    const me = this.chatService.currentUser;
    if (!me) return;
    const available = this.users.filter(u => u.id !== me.id).map(u => ({ ...u, selected: false }));
    this.dialog.open(CreateGroupDialogComponent, { width: '400px', data: { users: available } })
      .afterClosed().subscribe(res => {
        if (res) this.chatService.createGroup(res.name, [...res.members, me.id]);
      });
  }

  ngOnDestroy(): void { this.subs.forEach(s => s.unsubscribe()); }
}