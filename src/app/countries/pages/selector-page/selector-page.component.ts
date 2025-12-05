import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CountriesService } from '../../services/countries.service';
import { Region, SmallCountry } from '../../interface/country.interface';
import { filter, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-selector-page',
  templateUrl: './selector-page.component.html',
  styles: ``
})
export class SelectorPageComponent implements OnInit{
  public myForm!:FormGroup;
  public countriesByRegions!:SmallCountry[];
  public borders:SmallCountry[]=[]

  constructor(
    private fb:FormBuilder,
    private countriesService:CountriesService
  ){}

  get regions():Region[]{
    return this.countriesService.regions
  }

  ngOnInit(): void {
    this.myForm=this.fb.group({
      region: ['',Validators.required],
      country:[{value:'', disabled:true},Validators.required],
      border: [{value:'', disabled:true},Validators.required]
    });


    this.onRegionChanged();
    this.onCountryChange();
  }

  private onRegionChanged():void{
    this.myForm.get('region')!.valueChanges //Esta pendiente  de los cambios de region
    .pipe(
      tap(()=>{
        this.myForm.get('country')?.disable()
        this.myForm.get('country')?.setValue('')
      }),
      switchMap(region => this.countriesService.getCountriesByRegion(region))
    )
     .subscribe(value=>{
      this.countriesByRegions=value
      this.countriesByRegions.length>0
        ?this.myForm.get('country')?.enable()
        :this.myForm.get('country')?.disable()
     });
  }

  onCountryChange(){
    this.myForm.get('country')!.valueChanges //Esta al pendiente de los cambios de  country
    .pipe(
      tap(()=>{
        this.myForm.get('border')?.disable(),
        this.myForm.get('border')?.setValue('')
      }),
      filter((value:string)=>value.length>0), //Solo deja pasar (emite) los valores cuyo length sea mayor que 0
      switchMap((alphacode) => this.countriesService.getCountryByAlphaCode(alphacode)),
      switchMap(country=>this.countriesService.getCountryBordersByCodes(country?.borders ?? []))
    )
     .subscribe(countries=>{
     this.borders=countries
     console.log(this.borders)
     this.borders.length>0 && this.countriesByRegions.length>0
      ?this.myForm.get('border')?.enable()
      :this.myForm.get('border')?.disable()
     });
  }
}
