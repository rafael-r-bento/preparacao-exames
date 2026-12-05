import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EssaysList } from './essays-list';

describe('EssaysList', () => {
  let component: EssaysList;
  let fixture: ComponentFixture<EssaysList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EssaysList],
    }).compileComponents();

    fixture = TestBed.createComponent(EssaysList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
