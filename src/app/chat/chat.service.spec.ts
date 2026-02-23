import { TestBed } from '@angular/core/testing';
import { ChatService, ChatMessage, CurrentUser } from './chat.service';

describe('ChatService (with real socket.io-client)', () => {
  let service: ChatService;

  const mockUser: CurrentUser = { id: 'user1', name: 'User One', role: 'user' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ChatService]
    });
    service = TestBed.inject(ChatService);

    // Replace the real socket with a spy
    (service as any).socket = jasmine.createSpyObj('Socket', ['on', 'emit']);
    service.setCurrentUser(mockUser);
  });

  it('should send private message with correct mapping', () => {
    const msg: ChatMessage = { text: 'Hello Alice', ts: Date.now(), from: mockUser.id };
    service.sendPrivate('alice', msg);

    expect((service as any).socket.emit).toHaveBeenCalledWith(
      'private-message',
      jasmine.objectContaining({
        text: 'Hello Alice',
        from: mockUser.id,
        to: 'alice'
      })
    );
  });

  it('should send group message with correct mapping', () => {
    const msg: ChatMessage = { text: 'Hello Group', ts: Date.now(), from: mockUser.id };
    service.sendGroup('groupA', msg);

    expect((service as any).socket.emit).toHaveBeenCalledWith(
      'group-message',
      jasmine.objectContaining({
        text: 'Hello Group',
        from: mockUser.id,
        groupId: 'groupA'
      })
    );
  });

  it('should join group room successfully', () => {
    service.joinGroupRoom('groupA');
    expect((service as any).socket.emit).toHaveBeenCalledWith('join-group', 'groupA');
  });
});
