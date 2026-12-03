import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lumi } from '../../components/lumi/lumi';
import { AREAS } from '../../areas';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Lumi],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly areas = AREAS;
  protected readonly saudacao = Home.saudacaoDoMomento(new Date().getHours());

  private static saudacaoDoMomento(hora: number): string {
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  }
}
